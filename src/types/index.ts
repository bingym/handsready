// 数据类型定义
export interface SingleFunc {
  Name: string;
  Path: string;
  Description?: string;
  Keywords?: string[];
}

export interface FuncGroup {
  Slug: string;
  Keywords: string;
  Name: string;
  Data: SingleFunc[];
}
