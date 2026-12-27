import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { Routes, Route } from 'react-router-dom';
import { NotFound } from './pages/NotFound';
import { AppLayout } from './components/Layout';
import { ToolIndex } from './pages/tool/ToolIndex';
import { JSONFormat } from './pages/tool/JSONFormat';
import { Base64 } from './pages/tool/Base64';
import { Timestamp } from './pages/tool/Timestamp';
import { UUID } from './pages/tool/UUID';
import { Md5 } from './pages/tool/Md5';
import { Sha256 } from './pages/tool/Sha256';
import { UrlEncodeDecode } from './pages/tool/UrlEncodeDecode';
import { WordCount } from './pages/tool/WordCount';
import { SqlFormat } from './pages/tool/SqlFormat';
import { UnicodeZh } from './pages/tool/UnicodeZh';
import { ByteCalc } from './pages/tool/ByteCalc';
import { TextDiff } from './pages/tool/TextDiff';
import { ByteCount } from './pages/tool/ByteCount';
import { ExifInfo } from './pages/tool/ExifInfo';
import { ImageCompress } from './pages/tool/ImageCompress';
import { Qrcode } from './pages/tool/Qrcode';
import { RandomChars } from './pages/tool/RandomChars';
import { CoreValuesEncoder } from './pages/tool/CoreValuesEncoder';
import { NoiseMeter } from './pages/tool/NoiseMeter';
import { FuelCostCalc } from './pages/tool/FuelCostCalc';
import { LicensePlate } from './pages/tool/LicensePlate';
import { MarkdownPreview } from './pages/tool/MarkdownPreview';
import { BeijingTime } from './pages/tool/BeijingTime';
import { JwtDecoder } from './pages/tool/JwtDecoder';
import { BaseConverter } from './pages/tool/BaseConverter';
import { TextUtilities } from './pages/tool/TextUtilities';
import { RegexTester } from './pages/tool/RegexTester';
import { CronParser } from './pages/tool/CronParser';
import { JsonDiff } from './pages/tool/JsonDiff';
import { JsonYaml } from './pages/tool/JsonYaml';
import { CsvJson } from './pages/tool/CsvJson';
import { ColorConverter } from './pages/tool/ColorConverter';
import { DateCalculator } from './pages/tool/DateCalculator';
import { JsonTypes } from './pages/tool/JsonTypes';
import { JsonPath } from './pages/tool/JsonPath';
import { CurlConverter } from './pages/tool/CurlConverter';
import { LogViewer } from './pages/tool/LogViewer';
import { DataMasking } from './pages/tool/DataMasking';
import { Snowflake } from './pages/tool/Snowflake';
import { toolData } from './data/toolData';

export const renderRoute = (url: string) => renderToString(
  <MemoryRouter initialEntries={[url]}>
    <Routes>
      <Route path="/" element={<AppLayout />}>
        <Route index element={<ToolIndex />} />
        <Route path="tool" element={<ToolIndex />} />
        <Route path="tool/json-format" element={<JSONFormat />} /><Route path="tool/sql-format" element={<SqlFormat />} />
        <Route path="tool/timestamp" element={<Timestamp />} /><Route path="tool/md5" element={<Md5 />} /><Route path="tool/sha256" element={<Sha256 />} />
        <Route path="tool/base64" element={<Base64 />} /><Route path="tool/unicode-zh" element={<UnicodeZh />} /><Route path="tool/byte-calc" element={<ByteCalc />} />
        <Route path="tool/uuid" element={<UUID />} /><Route path="tool/url-encode-decode" element={<UrlEncodeDecode />} /><Route path="tool/text-diff" element={<TextDiff />} />
        <Route path="tool/word-count" element={<WordCount />} /><Route path="tool/byte-count" element={<ByteCount />} /><Route path="tool/exif-info" element={<ExifInfo />} />
        <Route path="tool/image-compress" element={<ImageCompress />} /><Route path="tool/qrcode" element={<Qrcode />} /><Route path="tool/random-chars" element={<RandomChars />} />
        <Route path="tool/core-values-encoder" element={<CoreValuesEncoder />} /><Route path="tool/noise-meter" element={<NoiseMeter />} /><Route path="tool/fuel-cost-calc" element={<FuelCostCalc />} />
        <Route path="tool/license-plate" element={<LicensePlate />} /><Route path="tool/markdown-preview" element={<MarkdownPreview />} />
        <Route path="tool/beijing-time" element={<BeijingTime />} />
        <Route path="tool/jwt-decoder" element={<JwtDecoder />} />
        <Route path="tool/base-converter" element={<BaseConverter />} />
        <Route path="tool/text-utilities" element={<TextUtilities />} />
        <Route path="tool/regex-tester" element={<RegexTester />} />
        <Route path="tool/cron-parser" element={<CronParser />} />
        <Route path="tool/json-diff" element={<JsonDiff />} />
        <Route path="tool/json-yaml" element={<JsonYaml />} />
        <Route path="tool/csv-json" element={<CsvJson />} />
        <Route path="tool/color-converter" element={<ColorConverter />} />
        <Route path="tool/date-calculator" element={<DateCalculator />} />
        <Route path="tool/json-types" element={<JsonTypes />} />
        <Route path="tool/json-path" element={<JsonPath />} />
        <Route path="tool/curl-converter" element={<CurlConverter />} />
        <Route path="tool/log-viewer" element={<LogViewer />} />
        <Route path="tool/data-masking" element={<DataMasking />} />
        <Route path="tool/snowflake" element={<Snowflake />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  </MemoryRouter>,
);

export const routeMetadata: Record<string, { title: string; description: string }> = {
  '/': { title: 'Developer Tools Online', description: 'A collection of practical browser-based tools for developers and everyday tasks.' },
  '/tool': { title: 'Developer Tools Online', description: 'Practical online tools for JSON, SQL, encoding, hashes, text, images and more.' },
};
for (const group of toolData) {
  for (const tool of group.Data) routeMetadata[tool.Path] = { title: tool.Name, description: tool.Description || `Use the ${tool.Name} browser tool online.` };
}

(globalThis as typeof globalThis & { __handsReadySSR?: { renderRoute: typeof renderRoute; routeMetadata: typeof routeMetadata } }).__handsReadySSR = { renderRoute, routeMetadata };
