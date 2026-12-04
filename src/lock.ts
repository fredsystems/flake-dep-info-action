export interface Locked {
  lastModified: number;
  narHash: string;
  owner: string;
  repo: string;
  rev: string;
  type: string;
}

export interface Original {
  owner: string;
  ref?: string;
  repo: string;
  type: string;
}

export interface Inputs {
  [key: string]: string;
}

export interface Node {
  locked: Locked;
  original: Original;
  inputs?: Inputs;
}

export interface Lock {
  nodes: { [key: string]: Node };
  root: string;
  version: number;
}

export interface ResolvedDep {
  owner: string;
  repo: string;
  rev: string;
  shortRev: string;
}

export function resolveDep(
  lock: Lock,
  input: string,
  shortRevLength: number,
): ResolvedDep {
  const inputs = lock.nodes.root.inputs;
  const rawName = inputs !== undefined ? inputs[input] : input;
  const dep = lock.nodes[rawName].locked;

  return {
    owner: dep.owner,
    repo: dep.repo,
    rev: dep.rev,
    shortRev: dep.rev.slice(0, shortRevLength),
  };
}
