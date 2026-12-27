import type { FuncGroup } from '@/types';

export const toolData: FuncGroup[] = [
  {
    Slug: 'json',
    Name: 'JSON & Data',
    Keywords: '数据',
    Data: [
      { Name: 'JSON Formatter', Path: '/tool/json-format', Description: 'Format, validate, escape and unescape JSON without losing large integers', Keywords: ['JSON格式化', '校验', '美化', '压缩', '转义', '反转义', 'escape', 'unescape', 'minify'] },
      { Name: 'JSON Diff', Path: '/tool/json-diff', Description: 'Compare JSON structures and inspect changes by path', Keywords: ['JSON对比', '比较', '差异', '结构对比'] },
      { Name: 'JSON to Types', Path: '/tool/json-types', Description: 'Generate TypeScript interfaces, Go structs and Java records', Keywords: ['类型生成', '代码生成', '接口定义', 'Golang', 'POJO'] },
      { Name: 'JSONPath Tester', Path: '/tool/json-path', Description: 'Query JSON by path and preview matching values in a table', Keywords: ['查询', '提取', '字段', '表格', 'JSONPath', 'SQL', 'IN'] },
      { Name: 'JSON ↔ YAML', Path: '/tool/json-yaml', Description: 'Convert JSON and YAML configuration files in either direction', Keywords: ['配置文件', '格式转换', 'yml'] },
      { Name: 'CSV ↔ JSON', Path: '/tool/csv-json', Description: 'Convert CSV, TSV and spreadsheet rows to or from JSON', Keywords: ['表格转换', '电子表格', 'Excel', 'Sheets', '逗号分隔'] },
      { Name: 'SQL Formatter', Path: '/tool/sql-format', Description: 'Format SQL queries with dialect support', Keywords: ['SQL格式化', '数据库', '查询', '美化'] },
    ],
  },
  {
    Slug: 'web',
    Name: 'Web & API',
    Keywords: '网络 接口',
    Data: [
      { Name: 'cURL to Code', Path: '/tool/curl-converter', Description: 'Convert cURL to Fetch, Axios, Python, Go or Java without sending requests', Keywords: ['请求转换', '代码转换', '接口调试', 'requests'] },
      { Name: 'URL Encode/Decode', Path: '/tool/url-encode-decode', Description: 'Encode or decode components and edit URL query parameters', Keywords: ['链接解析', '网址解析', 'URL解析', '参数编辑', '查询参数', '编码', '解码', 'parser', 'query', 'utm'] },
      { Name: 'JWT Decoder', Path: '/tool/jwt-decoder', Description: 'Inspect JWT headers, payloads and expiration times', Keywords: ['令牌解析', '登录', '过期时间', 'token', 'bearer'] },
      { Name: 'Log Viewer', Path: '/tool/log-viewer', Description: 'Filter local logs by level, time, trace ID or regex and export matches', Keywords: ['日志分析', '日志查看', '日志过滤', '日志筛选', '正则检索', 'JSONL'] },
    ],
  },
  {
    Slug: 'text',
    Name: 'Text & Documents',
    Keywords: '文本 文档',
    Data: [
      { Name: 'Text Utilities', Path: '/tool/text-utilities', Description: 'Clean, sort and deduplicate lines or export SQL lists and JSON arrays', Keywords: ['文本处理', '去重', '排序', '空行', '大小写', '合并', '拆分', '替换', 'SQL', 'IN'] },
      { Name: 'Regex Tester', Path: '/tool/regex-tester', Description: 'Test JavaScript patterns, inspect groups and preview replacements', Keywords: ['正则表达式测试', '匹配', '提取', '替换', 'regexp'] },
      { Name: 'Text Diff', Path: '/tool/text-diff', Description: 'Compare two texts and highlight differences', Keywords: ['文本对比', '差异', '比较'] },
      { Name: 'Markdown Preview', Path: '/tool/markdown-preview', Description: 'Edit Markdown and preview the rendered document', Keywords: ['编辑器', '预览', '文档', 'md'] },
      { Name: 'Word Count', Path: '/tool/word-count', Description: 'Count words, chars, lines and paragraphs', Keywords: ['字数统计', '字符数', '行数'] },
      { Name: 'Data Masking', Path: '/tool/data-masking', Description: 'Mask sensitive fields in JSON and text, then review before sharing', Keywords: ['数据脱敏', '隐私', '遮盖', '掩码', '手机号', '邮箱', 'redact'] },
    ],
  },
  {
    Slug: 'encoding',
    Name: 'Encoding & Hashing',
    Keywords: '编码 哈希',
    Data: [
      { Name: 'Base64 Encode/Decode', Path: '/tool/base64', Description: 'Encode/decode text or files to Base64', Keywords: ['编码', '解码', '文件'] },
      { Name: 'Unicode/Chinese', Path: '/tool/unicode-zh', Description: 'Convert between Unicode and Chinese', Keywords: ['中文', '汉字', '编码', '解码'] },
      { Name: 'MD5', Path: '/tool/md5', Description: 'Calculate MD5 checksums for files or hash text with optional HMAC', Keywords: ['文件校验', '哈希', '摘要', '校验和', 'checksum'] },
      { Name: 'SHA256', Path: '/tool/sha256', Description: 'Calculate SHA256 checksums for files or hash text with optional HMAC', Keywords: ['文件校验', '哈希', '摘要', '校验和', 'checksum', 'sha-256'] },
      { Name: 'Random Password Generator', Path: '/tool/random-chars', Description: 'Generate random passwords and strings', Keywords: ['随机密码', '密码生成器', '随机字符串'] },
      { Name: 'Core Values Encoder', Path: '/tool/core-values-encoder', Description: 'Encode/decode text with core socialist values', Keywords: ['社会主义核心价值观', '编码', '解码'] },
    ],
  },
  {
    Slug: 'time',
    Name: 'Date & Time',
    Keywords: '时间 日期',
    Data: [
      { Name: 'Timestamp', Path: '/tool/timestamp', Description: 'Convert timestamps and dates in batches across time zones', Keywords: ['批量转换', '时区', '微秒', '纳秒', '时间戳', '时间转换', '日期', 'unix', 'epoch', 'datetime'] },
      { Name: 'Date Calculator', Path: '/tool/date-calculator', Description: 'Count days and weekdays or add and subtract calendar dates', Keywords: ['日期计算', '日期加减', '日期差', '天数', '工作日', '间隔'] },
      { Name: 'Cron Parser', Path: '/tool/cron-parser', Description: 'Explain cron schedules and preview runs by time zone', Keywords: ['定时任务', '表达式解析', '执行时间', '时区', 'crontab'] },
      { Name: 'Beijing Time', Path: '/tool/beijing-time', Description: 'Show the current Beijing time (UTC+8) with second and millisecond precision', Keywords: ['北京时间', '时钟', '校时'] },
    ],
  },
  {
    Slug: 'numbers',
    Name: 'IDs & Numbers',
    Keywords: '数字 标识符',
    Data: [
      { Name: 'UUID', Path: '/tool/uuid', Description: 'Generate UUIDs and convert between common formats', Keywords: ['唯一标识符', '随机ID', 'guid'] },
      { Name: 'Snowflake ID Parser', Path: '/tool/snowflake', Description: 'Decode timestamps, worker IDs and sequence bits with a custom epoch', Keywords: ['雪花算法', '雪花ID解析', '分布式ID', 'Discord', 'Twitter'] },
      { Name: 'Number Base Converter', Path: '/tool/base-converter', Description: 'Convert integers between binary, octal, decimal, hex and bases 2–36', Keywords: ['进制转换', '二进制', '八进制', '十进制', '十六进制', '补码'] },
      { Name: 'Byte Calculator', Path: '/tool/byte-calc', Description: 'Convert between byte units (B/KB/MB/GB)', Keywords: ['字节计算器', '容量换算', '单位转换'] },
      { Name: 'Byte Count', Path: '/tool/byte-count', Description: 'Calculate string byte size in UTF-8/16/32', Keywords: ['字节统计', '字节数', '长度'] },
    ],
  },
  {
    Slug: 'images',
    Name: 'Images & Color',
    Keywords: '图像 图片 颜色',
    Data: [
      { Name: 'Image Compress', Path: '/tool/image-compress', Description: 'Resize, convert and compress images in batches', Keywords: ['格式转换', '批量压缩', 'WebP', 'JPG', 'PNG', 'ZIP', '图片压缩', '照片压缩', '图片缩放', 'resize'] },
      { Name: 'EXIF Info', Path: '/tool/exif-info', Description: 'Inspect photo metadata and export a PNG without EXIF', Keywords: ['移除', '清除', '隐私', 'GPS', 'remove', 'strip', '照片信息', '图片元数据', '相机'] },
      { Name: 'Color Converter', Path: '/tool/color-converter', Description: 'Convert CSS colors and check text contrast against a background', Keywords: ['颜色转换', '色值', '取色', '对比度', 'hex', 'rgb', 'hsl', 'hsv', 'oklch', 'WCAG'] },
      { Name: 'QR Code', Path: '/tool/qrcode', Description: 'Generate PNG or SVG codes and scan images or a camera feed', Keywords: ['相机', '摄像头', 'SVG', '二维码识别', '二维码生成', '扫码', '截图', 'scan', 'reader', 'decode'] },
    ],
  },
  {
    Slug: 'everyday',
    Name: 'Everyday',
    Keywords: '日常 生活',
    Data: [
      { Name: 'Noise Meter', Path: '/tool/noise-meter', Description: 'Detect ambient noise level in decibels using microphone', Keywords: ['噪音计', '噪声', '分贝', '麦克风'] },
      { Name: 'Fuel Cost Calculator', Path: '/tool/fuel-cost-calc', Description: 'Calculate vehicle fuel/electricity cost per kilometer', Keywords: ['油费', '油耗', '电费', '电耗', '成本计算'] },
      { Name: 'License Plate Simulator', Path: '/tool/license-plate', Description: 'Generate simulated license plate numbers for testing and demo', Keywords: ['车牌模拟器', '车牌生成'] },
    ],
  },
];
