export enum ToolId {
  JsonFormatter = 'json-formatter',
  Base64 = 'base64',
  Uuid = 'uuid',
  Regex = 'regex',
  Timestamp = 'timestamp',
  Hash = 'hash',
  JwtDecoder = 'jwt-decoder',
  ColorPicker = 'color-picker'
}

export interface Tool {
  id: ToolId;
  name: string;
  description: string;
  category: 'Data' | 'Encoding/Token' | 'Utility' | 'Design';
}
