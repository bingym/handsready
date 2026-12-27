export type Client = 'Fetch' | 'Axios' | 'Python' | 'Go' | 'Java';

// Tokenize literal shell arguments. Never evaluate substitutions or access local files.
function argumentsOf(text: string) {
  const args: string[] = [];
  let token = '',
    quote = '',
    started = false;
  const source = text.trim().replace(/\r\n/g, '\n');
  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    if (quote === c) {
      quote = '';
      continue;
    }
    if (quote === "'") {
      token += c;
      continue;
    }
    if (c === '\\') {
      const next = source[++i];
      if (next === undefined) throw new Error('Incomplete escape at end of command.');
      if (next === '\n') continue;
      if (quote && !['"', '\\', '$', '`'].includes(next)) token += '\\';
      token += next;
      started = true;
      continue;
    }
    if (!quote && (c === '"' || c === "'")) {
      quote = c;
      started = true;
      continue;
    }
    if (!quote && /\s/.test(c)) {
      if (started) args.push(token);
      token = '';
      started = false;
      continue;
    }
    if (c === '$' || c === '`' || (!quote && ';&|<>()'.includes(c)))
      throw new Error('Use literal arguments and quote URLs. Shell expressions are unsupported.');
    token += c;
    started = true;
  }
  if (quote) throw new Error('Unclosed quote.');
  if (started) args.push(token);
  return args;
}

export function parseCurl(text: string, hide: boolean) {
  const args = argumentsOf(text);
  if (args[0] !== 'curl') throw new Error('Start with curl followed by a quoted HTTP or HTTPS URL.');
  let url = '',
    method = '',
    json = false;
  const headers = new Map<string, string>();
  const data: string[] = [];
  const setUrl = (value: string) => {
    if (url) throw new Error('Enter one URL per command.');
    if (!/^https?:\/\//i.test(value) || !URL.canParse(value))
      throw new Error('Enter an absolute HTTP or HTTPS URL.');
    const parsed = new URL(value);
    if (parsed.username || parsed.password)
      throw new Error('Remove embedded URL credentials before converting.');
    url = value;
  };
  const setHeader = (name: string, value: string) => {
    const key = name.trim().toLowerCase();
    if (!/^[a-z0-9!#$%&'*+.^_|~-]+$/.test(key) || /[\r\n]/.test(value))
      throw new Error('Invalid HTTP header.');
    if (headers.has(key)) throw new Error('Combine repeated headers before converting.');
    const sensitive = /authorization|cookie|api[-_]?key|secret|token/i.test(key);
    headers.set(key, hide && sensitive ? '<REDACTED>' : value.trim());
  };
  for (let i = 1; i < args.length; i++) {
    const arg = args[i];
    if (!arg.startsWith('-')) {
      setUrl(arg);
      continue;
    }
    if (
      [
        '-s',
        '--silent',
        '-S',
        '--show-error',
        '-sS',
        '-L',
        '--location',
        '--compressed',
        '-v',
        '--verbose',
      ].includes(arg)
    )
      continue;
    const option = arg.startsWith('--') ? arg.split('=')[0] : arg.slice(0, 2);
    const value = arg === option ? args[++i] : arg.slice(option.length + (option.startsWith('--') ? 1 : 0));
    if (value === undefined) throw new Error('Missing value for ' + option);
    switch (option) {
      case '--url':
        setUrl(value);
        break;
      case '-X':
      case '--request':
        method = value.toUpperCase();
        break;
      case '-H':
      case '--header': {
        const colon = value.indexOf(':');
        if (colon <= 0) throw new Error('Expected a header name and value separated by a colon.');
        setHeader(value.slice(0, colon), value.slice(colon + 1));
        break;
      }
      case '-A':
      case '--user-agent':
        setHeader('user-agent', value);
        break;
      case '-e':
      case '--referer':
        setHeader('referer', value);
        break;
      case '-b':
      case '--cookie':
        if (!value.includes('=')) throw new Error('Cookie files are unsupported.');
        setHeader('cookie', value);
        break;
      case '-d':
      case '--data':
      case '--data-raw':
      case '--data-binary':
      case '--data-ascii':
      case '--json':
        if (option !== '--data-raw' && value.startsWith('@'))
          throw new Error('File references are unsupported. Paste the body as text.');
        if (option === '--json') json = true;
        data.push(value);
        break;
      default:
        throw new Error('Unsupported cURL option ' + option);
    }
  }
  if (!url) throw new Error('Missing request URL.');
  method ||= data.length ? 'POST' : 'GET';
  if (!/^[A-Z][A-Z0-9-]*$/.test(method)) throw new Error('Invalid method.');
  if (data.length && !headers.has('content-type'))
    headers.set('content-type', json ? 'application/json' : 'application/x-www-form-urlencoded');
  if (json && !headers.has('accept')) headers.set('accept', 'application/json');
  return {
    method,
    url,
    headers: Object.fromEntries(headers),
    body: data.length ? data.join(json ? '' : '&') : undefined,
  };
}

export function curlCode(text: string, client: Client, hide: boolean) {
  const request = parseCurl(text, hide);
  const { url, method, headers, body } = request;
  const quote = (s: string) => JSON.stringify(s);
  const args = quote(method) + ', ' + quote(url);
  const fields = Object.entries(headers).map(([k, v]) => quote(k) + ', ' + quote(v));
  const hasBody = body !== undefined;
  if (client === 'Fetch') {
    if (hasBody && ['GET', 'HEAD'].includes(method))
      throw new Error('Fetch does not support a body on GET or HEAD.');
    return (
      'const response = await fetch(' +
      quote(url) +
      ', ' +
      JSON.stringify({ method, headers, body }, null, 2) +
      ');\nconsole.log(await response.text());'
    );
  }
  if (client === 'Axios')
    return (
      'import axios from "axios";\n\nconst response = await axios(' +
      JSON.stringify({ method, url, headers, data: body }, null, 2) +
      ');\nconsole.log(response.data);'
    );
  if (client === 'Python')
    return (
      'import requests\n\nresponse = requests.request(\n    ' +
      args +
      ',\n    headers=' +
      JSON.stringify(headers, null, 4).replaceAll('\n', '\n    ') +
      ',\n' +
      (hasBody ? '    data=' + quote(body) + '.encode("utf-8"),\n' : '') +
      '    timeout=30,\n)\nprint(response.text)'
    );
  if (client === 'Go')
    return [
      'package main',
      '',
      'import (',
      '  "fmt"',
      '  "io"',
      '  "net/http"',
      ...(hasBody ? ['  "strings"'] : []),
      '  "time"',
      ')',
      '',
      'func main() {',
      '  req, err := http.NewRequest(' +
        args +
        ', ' +
        (hasBody ? 'strings.NewReader(' + quote(body) + ')' : 'nil') +
        ')',
      '  if err != nil { panic(err) }',
      ...fields.map((field) => '  req.Header.Set(' + field + ')'),
      '  client := &http.Client{Timeout: 30 * time.Second}',
      '  resp, err := client.Do(req)',
      '  if err != nil { panic(err) }',
      '  defer resp.Body.Close()',
      '  data, err := io.ReadAll(resp.Body)',
      '  if err != nil { panic(err) }',
      '  fmt.Println(string(data))',
      '}',
    ].join('\n');
  return [
    'import java.net.URI;',
    'import java.net.http.*;',
    'import java.time.Duration;',
    '',
    'class Example {',
    '  public static void main(String[] args) throws Exception {',
    '    var request = HttpRequest.newBuilder(URI.create(' + quote(url) + '))',
    '      .timeout(Duration.ofSeconds(30))',
    ...fields.map((field) => '      .header(' + field + ')'),
    '      .method(' +
      quote(method) +
      ', HttpRequest.BodyPublishers.' +
      (hasBody ? 'ofString(' + quote(body) + ')' : 'noBody()') +
      ')',
    '      .build();',
    '    var response = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.ofString());',
    '    System.out.println(response.body());',
    '  }',
    '}',
  ].join('\n');
}
