import { getStringEnv } from 'share/constants/config';
import path from 'path';

export const getProtoDir = () => {
  return path.join(process.cwd(), getStringEnv('PROTO_DIR'));
};

export const getProtoCommonPackage = () => {
  return path.join(getProtoDir(), getStringEnv('PROTO_COMMON_PACKAGE'));
};
