const express = require('express');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static('.'));

const tmpDir = path.join(__dirname, 'tmp');
if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir);

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

app.post('/api/extract-audio', async (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: '请输入链接' });

  const audioFile = path.join(tmpDir, `${Date.now()}.mp3`);

  try {
    const cmd = `yt-dlp -x --audio-format mp3 -o "${audioFile}" "${url}"`;
    exec(cmd, (error) => {
      if (error) return res.json({ error: '解析失败，可能平台不支持' });
      const filename = path.basename(audioFile);
      res.json({ audioUrl: `/tmp/${filename}` });
    });
  } catch (e) {
    res.json({ error: '服务异常' });
  }
});

app.use('/tmp', express.static(tmpDir));

const PORT = 2828;
app.listen(PORT, '127.0.0.1', () => {
  console.log(`服务已启动：http://127.0.0.1:${PORT}`);
});
