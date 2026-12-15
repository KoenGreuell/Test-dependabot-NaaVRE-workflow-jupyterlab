import { IAssetVersionsRef, IBaseAsset } from './BaseAssets';

export interface IFileAsset extends IBaseAsset {
  file: string;
  sha256sum: string | null;
}

export interface IWorkflowFile extends IFileAsset {
  version: number;
  versions: Array<IAssetVersionsRef>;
}

export interface IFileAssetPresignResponse {
  key: string;
  url: string;
}
