import { Suspense, lazy, type ReactNode } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AppLayout } from './components/Layout';
import { NotFound } from './pages/NotFound';
import { PageSkeleton } from './components/PageSkeleton';

const Lazy = ({ children }: { children: ReactNode }) => (
  <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
);

const ToolIndex = lazy(() => import('./pages/tool/ToolIndex').then(m => ({ default: m.ToolIndex })));

const JSONFormat = lazy(() => import('./pages/tool/JSONFormat').then(m => ({ default: m.JSONFormat })));
const Base64 = lazy(() => import('./pages/tool/Base64').then(m => ({ default: m.Base64 })));
const Timestamp = lazy(() => import('./pages/tool/Timestamp').then(m => ({ default: m.Timestamp })));
const UUID = lazy(() => import('./pages/tool/UUID').then(m => ({ default: m.UUID })));
const Md5 = lazy(() => import('./pages/tool/Md5').then(m => ({ default: m.Md5 })));
const Sha256 = lazy(() => import('./pages/tool/Sha256').then(m => ({ default: m.Sha256 })));
const UrlEncodeDecode = lazy(() => import('./pages/tool/UrlEncodeDecode').then(m => ({ default: m.UrlEncodeDecode })));
const WordCount = lazy(() => import('./pages/tool/WordCount').then(m => ({ default: m.WordCount })));
const SqlFormat = lazy(() => import('./pages/tool/SqlFormat').then(m => ({ default: m.SqlFormat })));
const UnicodeZh = lazy(() => import('./pages/tool/UnicodeZh').then(m => ({ default: m.UnicodeZh })));
const ByteCalc = lazy(() => import('./pages/tool/ByteCalc').then(m => ({ default: m.ByteCalc })));
const TextDiff = lazy(() => import('./pages/tool/TextDiff').then(m => ({ default: m.TextDiff })));
const ByteCount = lazy(() => import('./pages/tool/ByteCount').then(m => ({ default: m.ByteCount })));
const ExifInfo = lazy(() => import('./pages/tool/ExifInfo').then(m => ({ default: m.ExifInfo })));
const ImageCompress = lazy(() => import('./pages/tool/ImageCompress').then(m => ({ default: m.ImageCompress })));
const Qrcode = lazy(() => import('./pages/tool/Qrcode').then(m => ({ default: m.Qrcode })));
const RandomChars = lazy(() => import('./pages/tool/RandomChars').then(m => ({ default: m.RandomChars })));
const CoreValuesEncoder = lazy(() => import('./pages/tool/CoreValuesEncoder').then(m => ({ default: m.CoreValuesEncoder })));
const NoiseMeter = lazy(() => import('./pages/tool/NoiseMeter').then(m => ({ default: m.NoiseMeter })));
const FuelCostCalc = lazy(() => import('./pages/tool/FuelCostCalc').then(m => ({ default: m.FuelCostCalc })));
const LicensePlate = lazy(() => import('./pages/tool/LicensePlate').then(m => ({ default: m.LicensePlate })));
const MarkdownPreview = lazy(() => import('./pages/tool/MarkdownPreview').then(m => ({ default: m.MarkdownPreview })));
const BeijingTime = lazy(() => import('./pages/tool/BeijingTime').then(m => ({ default: m.BeijingTime })));
const JwtDecoder = lazy(() => import('./pages/tool/JwtDecoder').then(m => ({ default: m.JwtDecoder })));
const BaseConverter = lazy(() => import('./pages/tool/BaseConverter').then(m => ({ default: m.BaseConverter })));
const TextUtilities = lazy(() => import('./pages/tool/TextUtilities').then(m => ({ default: m.TextUtilities })));
const RegexTester = lazy(() => import('./pages/tool/RegexTester').then(m => ({ default: m.RegexTester })));
const CronParser = lazy(() => import('./pages/tool/CronParser').then(m => ({ default: m.CronParser })));
const JsonDiff = lazy(() => import('./pages/tool/JsonDiff').then(m => ({ default: m.JsonDiff })));
const JsonYaml = lazy(() => import('./pages/tool/JsonYaml').then(m => ({ default: m.JsonYaml })));
const CsvJson = lazy(() => import('./pages/tool/CsvJson').then(m => ({ default: m.CsvJson })));
const ColorConverter = lazy(() => import('./pages/tool/ColorConverter').then(m => ({ default: m.ColorConverter })));
const DateCalculator = lazy(() => import('./pages/tool/DateCalculator').then(m => ({ default: m.DateCalculator })));
const JsonTypes = lazy(() => import('./pages/tool/JsonTypes').then(m => ({ default: m.JsonTypes })));
const JsonPath = lazy(() => import('./pages/tool/JsonPath').then(m => ({ default: m.JsonPath })));
const CurlConverter = lazy(() => import('./pages/tool/CurlConverter').then(m => ({ default: m.CurlConverter })));
const LogViewer = lazy(() => import('./pages/tool/LogViewer').then(m => ({ default: m.LogViewer })));
const DataMasking = lazy(() => import('./pages/tool/DataMasking').then(m => ({ default: m.DataMasking })));
const Snowflake = lazy(() => import('./pages/tool/Snowflake').then(m => ({ default: m.Snowflake })));

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Lazy><ToolIndex /></Lazy>} />

          <Route path="tool" element={<Lazy><ToolIndex /></Lazy>} />
          <Route path="tool/json-format" element={<Lazy><JSONFormat /></Lazy>} />
          <Route path="tool/sql-format" element={<Lazy><SqlFormat /></Lazy>} />
          <Route path="tool/timestamp" element={<Lazy><Timestamp /></Lazy>} />
          <Route path="tool/md5" element={<Lazy><Md5 /></Lazy>} />
          <Route path="tool/sha256" element={<Lazy><Sha256 /></Lazy>} />
          <Route path="tool/base64" element={<Lazy><Base64 /></Lazy>} />
          <Route path="tool/unicode-zh" element={<Lazy><UnicodeZh /></Lazy>} />
          <Route path="tool/byte-calc" element={<Lazy><ByteCalc /></Lazy>} />
          <Route path="tool/uuid" element={<Lazy><UUID /></Lazy>} />
          <Route path="tool/url-encode-decode" element={<Lazy><UrlEncodeDecode /></Lazy>} />
          <Route path="tool/text-diff" element={<Lazy><TextDiff /></Lazy>} />
          <Route path="tool/word-count" element={<Lazy><WordCount /></Lazy>} />
          <Route path="tool/byte-count" element={<Lazy><ByteCount /></Lazy>} />
          <Route path="tool/exif-info" element={<Lazy><ExifInfo /></Lazy>} />
          <Route path="tool/image-compress" element={<Lazy><ImageCompress /></Lazy>} />
          <Route path="tool/qrcode" element={<Lazy><Qrcode /></Lazy>} />
          <Route path="tool/random-chars" element={<Lazy><RandomChars /></Lazy>} />
          <Route path="tool/core-values-encoder" element={<Lazy><CoreValuesEncoder /></Lazy>} />
          <Route path="tool/noise-meter" element={<Lazy><NoiseMeter /></Lazy>} />
          <Route path="tool/fuel-cost-calc" element={<Lazy><FuelCostCalc /></Lazy>} />
          <Route path="tool/license-plate" element={<Lazy><LicensePlate /></Lazy>} />
          <Route path="tool/markdown-preview" element={<Lazy><MarkdownPreview /></Lazy>} />
          <Route path="tool/beijing-time" element={<Lazy><BeijingTime /></Lazy>} />

          <Route path="tool/jwt-decoder" element={<Lazy><JwtDecoder /></Lazy>} />
          <Route path="tool/base-converter" element={<Lazy><BaseConverter /></Lazy>} />
          <Route path="tool/text-utilities" element={<Lazy><TextUtilities /></Lazy>} />
          <Route path="tool/regex-tester" element={<Lazy><RegexTester /></Lazy>} />
          <Route path="tool/cron-parser" element={<Lazy><CronParser /></Lazy>} />
          <Route path="tool/json-diff" element={<Lazy><JsonDiff /></Lazy>} />
          <Route path="tool/json-yaml" element={<Lazy><JsonYaml /></Lazy>} />
          <Route path="tool/csv-json" element={<Lazy><CsvJson /></Lazy>} />
          <Route path="tool/color-converter" element={<Lazy><ColorConverter /></Lazy>} />
          <Route path="tool/date-calculator" element={<Lazy><DateCalculator /></Lazy>} />
          <Route path="tool/json-types" element={<Lazy><JsonTypes /></Lazy>} />
          <Route path="tool/json-path" element={<Lazy><JsonPath /></Lazy>} />
          <Route path="tool/curl-converter" element={<Lazy><CurlConverter /></Lazy>} />
          <Route path="tool/log-viewer" element={<Lazy><LogViewer /></Lazy>} />
          <Route path="tool/data-masking" element={<Lazy><DataMasking /></Lazy>} />
          <Route path="tool/snowflake" element={<Lazy><Snowflake /></Lazy>} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
