// 数据类型定义
export interface SingleFunc {
  Name: string;
  Path: string;
  Description?: string;
  Keywords?: string[];
}

export interface FuncGroup {
  Name: string;
  Data: SingleFunc[];
}
