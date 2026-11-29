import { Highlight, Prism } from "prism-react-renderer";

/**
 * Tokenizer prism-react-renderer menghasilkan token (bukan HTML); tiap token dirender sebagai <span> React
 * sehingga isi kode selalu berupa teks. Dimuat lazy dari PostContent (chunk terpisah).
 * Bahasa bawaan paket: js, jsx, json, sql, yaml, html, css. bash/http/nginx didaftarkan di bawah (grammar ringkas).
 */
const { languages } = Prism;

if (!languages.bash) {
  languages.bash = {
    comment: { pattern: /(^|[^"{\\$])#.*/, lookbehind: true },
    string: { pattern: /"(?:\\[\s\S]|[^"\\])*"|'[^']*'/, greedy: true },
    variable: /\$(?:\w+|\{[^}]*\})/,
    keyword: /\b(?:if|then|else|elif|fi|for|in|do|done|while|case|esac|function|export|local|return|sudo)\b/,
    function: /\b(?:cd|echo|git|npm|npx|node|ls|cat|cp|mv|rm|mkdir|chmod|chown|curl|docker|systemctl|apt|ssh|scp|grep|sed|tar)\b/,
    number: /\b\d+\b/,
    operator: /&&|\|\|?|;|>>?|<|--?[a-zA-Z][\w-]*/,
  };
}

if (!languages.http) {
  languages.http = {
    comment: { pattern: /^#.*/m },
    "request-line": {
      pattern: /^(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\s+\S+(?:\s+HTTP\/[\d.]+)?/m,
      inside: { keyword: /^[A-Z]+/, url: /\S+/ },
    },
    "status-line": {
      pattern: /^HTTP\/[\d.]+\s+\d{3}.*/m,
      inside: { keyword: /^HTTP\/[\d.]+/, number: /\b\d{3}\b/ },
    },
    "header-name": { pattern: /^[\w-]+(?=:)/m, alias: "keyword" },
    string: /"(?:\\.|[^"\\])*"/,
    number: /\b\d+\b/,
    punctuation: /[{}[\],:]/,
  };
}

if (!languages.nginx) {
  languages.nginx = {
    comment: { pattern: /(^|\s)#.*/, lookbehind: true },
    string: { pattern: /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/, greedy: true },
    variable: /\$\w+/,
    keyword: /\b(?:server|location|upstream|http|events|listen|server_name|root|index|return|rewrite|proxy_pass|proxy_set_header|try_files|ssl_certificate|ssl_certificate_key|add_header|include|error_page|gzip|expires|if|set|alias|client_max_body_size)\b/,
    number: /\b\d+[a-z]?\b/,
    punctuation: /[{};]/,
  };
}

// Tema kosong: warna diatur lewat class `.token.*` di globals.css (token @theme, ikut mode terang/gelap).
const EMPTY_THEME = { plain: {}, styles: [] };

export default function CodeHighlight({ lang, code }) {
  return (
    <Highlight prism={Prism} theme={EMPTY_THEME} code={code} language={lang}>
      {({ tokens, getTokenProps }) => (
        <code>
          {tokens.map((line, i) => (
            <span key={i}>
              {line.map((token, j) => {
                const { style: _style, ...props } = getTokenProps({ token });
                return <span key={j} {...props} />;
              })}
              {i < tokens.length - 1 ? "\n" : null}
            </span>
          ))}
        </code>
      )}
    </Highlight>
  );
}
