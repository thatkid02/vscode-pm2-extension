import * as fse from 'fs-extra';

export interface NodePackage {
    main?: string;
    name?: string;
    scripts?: { [key: string]: string };
    version?: string;
}

export async function readPackage(packagePath: string): Promise<NodePackage> {
    return <NodePackage>await fse.readJson(packagePath);
}