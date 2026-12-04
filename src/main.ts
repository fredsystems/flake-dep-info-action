import * as core from "@actions/core";
import * as fs from "fs";
import { type Lock, resolveDep } from "./lock.ts";

(async (): Promise<void> => {
  try {
    const input = core.getInput("input", { required: true });
    const lockfile = core.getInput("lockfile", { required: true });
    const shortRevLength = JSON.parse(
      core.getInput("short-rev-length", { required: true }),
    );
    const fileContents = fs.readFileSync(lockfile, { encoding: "utf8" });
    const lock: Lock = JSON.parse(fileContents);
    const dep = resolveDep(lock, input, shortRevLength);

    // see https://github.com/actions/toolkit/issues/777
    // for why each call prints a newline
    core.setOutput("owner", dep.owner);
    core.setOutput("repo", dep.repo);
    core.setOutput("rev", dep.rev);
    core.setOutput("short-rev", dep.shortRev);
  } catch (error) {
    core.setFailed(`Action failed with error: ${error}`);
  }
})();
