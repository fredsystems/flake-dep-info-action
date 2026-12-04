{
  description = "flake-dep-info-action";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";

    precommit-base = {
      url = "github:fredsystems/pre-commit-checks";
      inputs.nixpkgs.follows = "nixpkgs";
    };
  };

  outputs =
    {
      nixpkgs,
      precommit-base,
      ...
    }:
    let
      inherit (nixpkgs) lib;
      forAllSystems = lib.genAttrs precommit-base.lib.supportedSystems;

      precommitCheckFor =
        system:
        precommit-base.lib.mkCheck {
          inherit system;
          src = ./.;

          extraExcludes = [
            "^dist/"
            "^CHANGELOG\\.md$"
          ];

          check_javascript = true;
          javascript = {
            enableBiome = true;
            enableTsc = true;
            tsConfig = "tsconfig.json";
            # The project's own tsc: npm owns TypeScript, and the dev shell
            # runs `npm install` before CI's `pre-commit run`.
            tscCommand = "node_modules/.bin/tsc";
          };
        };
    in
    {
      checks = forAllSystems (system: {
        pre-commit-check = precommitCheckFor system;
      });

      devShells = forAllSystems (
        system:
        let
          pkgs = nixpkgs.legacyPackages.${system};
          precommitCheck = precommitCheckFor system;
        in
        {
          default = pkgs.mkShell {
            name = "flake-dep-info-action";
            buildInputs =
              precommitCheck.enabledPackages
              ++ (with pkgs; [
                fd
                git
                nodejs_24
                npm-check
              ]);

            # npm forces output that can't possibly be useful to stdout so redirect
            # stdout to stderr
            shellHook = ''
              ${precommitCheck.shellHook}
              npm install --no-fund 1>&2
            '';
          };
        }
      );
    };
}
