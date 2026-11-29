import fs from "node:fs";
import path from "node:path";
import {
  emptyDatabase,
  type Database,
  type StorePersistence,
} from "@/server/store-model";

export class FilePersistence implements StorePersistence {
  private readonly file: string;

  constructor(private readonly directory: string) {
    fs.mkdirSync(path.join(directory, "verification"), { recursive: true });
    this.file = path.join(directory, "db.json");
    if (!fs.existsSync(this.file)) this.write(emptyDatabase());
  }

  read(): Database {
    return {
      ...emptyDatabase(),
      ...JSON.parse(fs.readFileSync(this.file, "utf8")),
    };
  }

  write(database: Database) {
    const temporary = `${this.file}.tmp`;
    fs.writeFileSync(temporary, JSON.stringify(database, null, 2), {
      mode: 0o600,
    });
    fs.renameSync(temporary, this.file);
  }

  private filePath(id: string) {
    if (!/^[a-f0-9]{24}$/.test(id))
      throw new Error("Invalid verification identifier.");
    return path.join(this.directory, "verification", `${id}.bin`);
  }

  readFile(id: string) {
    const file = this.filePath(id);
    return fs.existsSync(file) ? fs.readFileSync(file) : null;
  }

  writeFile(id: string, bytes: Buffer) {
    fs.writeFileSync(this.filePath(id), bytes, { mode: 0o600 });
  }

  removeFile(id: string) {
    fs.rmSync(this.filePath(id), { force: true });
  }
}
