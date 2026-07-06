#!/usr/bin/env node
// yahoo-proxy.js — lightweight local proxy for watchlist_tracker.html
// Usage: node yahoo-proxy.js
// Runs on http://localhost:3456

const http = require('http');
const https = require('https');
const url = require('url');

const PORT = 3456;

const server = http.createServer(async (req, res) => {
  const parsed = url.parse(req.url, true);
  const pathname = parsed.pathname;

  if (pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok' }));
    return;
  }

  if (pathname !== '/price') {
    res.writeHead(404);
    res.end('Not found');
    return;
  }

  const ticker = (parsed.query.ticker || '').replace(/[^A-Za-z0-9.\-]/g, '');
  if (!ticker) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'missing ticker' }));
    return;
  }

  const targetUrl = `https://query1.finance.yahoo.com/v8/finance/chart/${ticker}?interval=1d&range=1d`;

  https.get(targetUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      'Accept': 'application/json',
      'Accept-Language': 'en-US,en;q=0.5',
      'Origin': 'http://localhost',
      'Referer': 'https://finance.yahoo.com/',
    }
  }, (yRes) => {
    let body = '';
    yRes.on('data', chunk => body += chunk);
    yRes.on('end', () => {
      try {
        const json = JSON.parse(body);
        const result = json?.chart?.result?.[0];
        if (!result) {
          // Try query2
          const targetUrl2 = `https://query2.finance.yahoo.com/v8/finance/chart/${ticker}?interval=1d&range=1d`;
          https.get(targetUrl2, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
              'Accept': 'application/json',
            }
          }, (yRes2) => {
            let body2 = '';
            yRes2.on('data', chunk => body2 += chunk);
            yRes2.on('end', () => {
              try {
                const json2 = JSON.parse(body2);
                const result2 = json2?.chart?.result?.[0];
                if (!result2) {
                  res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
                  res.end(JSON.stringify({ ticker, price: null, error: 'no data' }));
                  return;
                }
                const meta2 = result2.meta;
                res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
                res.end(JSON.stringify({
                  ticker,
                  price: meta2.regularMarketPrice ?? meta2.previousClose ?? null,
                  change: meta2.regularMarketChange ?? 0,
                  changePercent: meta2.regularMarketChangePercent ?? 0,
                  currency: meta2.currency ?? 'USD'
                }));
              } catch {
                res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
                res.end(JSON.stringify({ ticker, price: null, error: 'parse_error' }));
              }
            });
          }).on('error', () => {
            res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
            res.end(JSON.stringify({ ticker, price: null, error: 'fetch_error' }));
          });
          return;
        }
        const meta = result.meta;
        res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
        res.end(JSON.stringify({
          ticker,
          price: meta.regularMarketPrice ?? meta.previousClose ?? null,
          change: meta.regularMarketChange ?? 0,
          changePercent: meta.regularMarketChangePercent ?? 0,
          currency: meta.currency ?? 'USD'
        }));
      } catch {
        res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
        res.end(JSON.stringify({ ticker, price: null, error: 'parse_error' }));
      }
    });
  }).on('error', () => {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
    res.end(JSON.stringify({ ticker, price: null, error: 'fetch_error' }));
  });
});

server.listen(PORT, () => {
  console.log(`Yahoo proxy running at http://localhost:${PORT}`);
  console.log(`Usage: http://localhost:${PORT}/price?ticker=KTOS`);
});
