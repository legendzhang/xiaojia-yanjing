const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(express.json());
const PORT = 3023;
const UPLOAD_DIR = '/root/yanjing';

if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, UPLOAD_DIR);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    }
});

const upload = multer({ storage });

app.get('/', (req, res) => {
    const html = `
<!DOCTYPE html>
<html lang="zh">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>文件上传服务</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            min-height: 100vh;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 20px;
        }
        .main-wrapper {
            display: flex;
            gap: 20px;
            max-width: 1100px;
            margin: 0 auto;
        }
        .container {
            background: white;
            border-radius: 20px;
            padding: 30px;
            box-shadow: 0 25px 50px rgba(0,0,0,0.2);
            width: 450px;
            flex-shrink: 0;
        }
        .file-list-container {
            background: white;
            border-radius: 20px;
            padding: 30px;
            box-shadow: 0 25px 50px rgba(0,0,0,0.2);
            flex: 1;
            max-height: 80vh;
            overflow-y: auto;
        }
        h1 { text-align: center; color: #333; margin-bottom: 10px; font-size: 24px; }
        .subtitle { text-align: center; color: #666; margin-bottom: 30px; font-size: 14px; }
        .file-list-title { color: #333; font-size: 18px; margin-bottom: 20px; padding-bottom: 15px; border-bottom: 1px solid #eee; }
        .drop-zone {
            border: 3px dashed #667eea;
            border-radius: 15px;
            padding: 50px 20px;
            text-align: center;
            cursor: pointer;
            transition: all 0.3s ease;
            background: #f8f9ff;
        }
        .drop-zone:hover, .drop-zone.dragover {
            border-color: #764ba2;
            background: #f0f0ff;
            transform: scale(1.02);
        }
        .drop-zone-icon { font-size: 48px; margin-bottom: 15px; }
        .drop-zone-text { color: #666; font-size: 16px; }
        .drop-zone-hint { color: #999; font-size: 13px; margin-top: 10px; }
        #fileInput { display: none; }
        .upload-list { margin-top: 30px; }
        .file-item {
            background: #f8f9ff;
            border-radius: 10px;
            padding: 15px;
            margin-bottom: 10px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            animation: slideIn 0.3s ease;
        }
        @keyframes slideIn {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .file-info { display: flex; align-items: center; gap: 10px; }
        .file-icon {
            width: 36px; height: 36px;
            background: #667eea;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 14px;
        }
        .file-name {
            color: #333;
            font-size: 14px;
            max-width: 200px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .file-status { font-size: 13px; font-weight: 500; }
        .file-status.success { color: #10b981; }
        .file-status.error { color: #ef4444; }
        .file-status.uploading { color: #f59e0b; }
        .upload-count { text-align: center; color: #666; margin-top: 20px; font-size: 14px; }
        .uploaded-item {
            background: #f8f9ff;
            border-radius: 10px;
            padding: 12px 15px;
            margin-bottom: 10px;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }
        .uploaded-info { display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0; }
        .uploaded-name {
            color: #333;
            font-size: 14px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            flex: 1;
        }
        .uploaded-size { color: #999; font-size: 12px; margin-left: 10px; }
        .uploaded-time { color: #999; font-size: 11px; margin-left: 10px; white-space: nowrap; }
        .file-actions { display: flex; gap: 8px; margin-left: 10px; }
        .btn {
            padding: 6px 12px;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: 12px;
            transition: all 0.2s;
        }
        .btn-download { background: #667eea; color: white; }
        .btn-download:hover { background: #5568d3; }
        .btn-rename { background: #f59e0b; color: white; }
        .btn-rename:hover { background: #d97706; }
        .btn-delete { background: #ef4444; color: white; }
        .btn-delete:hover { background: #dc2626; }
        .empty-list { text-align: center; color: #999; padding: 40px; font-size: 14px; }
    </style>
</head>
<body>
    <div class="main-wrapper">
        <div class="container">
            <h1>文件上传服务</h1>
            <p class="subtitle">拖拽文件到此处上传</p>
            <div class="drop-zone" id="dropZone">
                <div class="drop-zone-icon">📁</div>
                <div class="drop-zone-text">点击选择文件 或 拖拽文件到这里</div>
                <div class="drop-zone-hint">支持多个文件同时上传</div>
            </div>
            <input type="file" id="fileInput" multiple>
            <div class="upload-list" id="uploadList"></div>
            <div class="upload-count" id="uploadCount"></div>
        </div>
        <div class="file-list-container">
            <h2 class="file-list-title">已上传文件</h2>
            <div id="fileList"></div>
        </div>
    </div>
    <script>
        const dropZone = document.getElementById('dropZone');
        const fileInput = document.getElementById('fileInput');
        const uploadList = document.getElementById('uploadList');
        const fileList = document.getElementById('fileList');
        const uploadCount = document.getElementById('uploadCount');
        let successCount = 0;
        let totalCount = 0;

        document.body.addEventListener('dragover', (e) => e.preventDefault());
        document.body.addEventListener('drop', (e) => e.preventDefault());

        function formatSize(bytes) {
            if (bytes < 1024) return bytes + ' B';
            if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
            return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
        }

        function formatTime(date) {
            return new Date(date).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
        }

        function loadFileList() {
            fetch('/files').then(r => r.json()).then(data => {
                if (data.files.length === 0) {
                    fileList.innerHTML = '<div class="empty-list">暂无已上传文件</div>';
                    return;
                }
                let html = '';
                for (const f of data.files) {
                    const encodedName = encodeURIComponent(f.name);
                    html += '<div class="uploaded-item"><div class="uploaded-info"><div class="file-icon">📄</div><div class="uploaded-name" title="' + f.name + '">' + f.name + '</div><div class="uploaded-size">' + formatSize(f.size) + '</div><div class="uploaded-time">' + formatTime(f.time) + '</div></div><div class="file-actions"><button class="btn btn-rename" data-name="' + encodedName + '">重命名</button><button class="btn btn-download" data-name="' + encodedName + '">下载</button><button class="btn btn-delete" data-name="' + encodedName + '">删除</button></div></div>';
                }
                fileList.innerHTML = html;
                
                document.querySelectorAll('.btn-download').forEach(btn => {
                    btn.onclick = () => window.open('/download/' + btn.dataset.name);
                });
                document.querySelectorAll('.btn-delete').forEach(btn => {
                    btn.onclick = () => {
                        if (confirm('确定删除? ' + decodeURIComponent(btn.dataset.name) + ' ?')) {
                            fetch('/delete/' + btn.dataset.name, { method: 'DELETE' }).then(r => r.json()).then(d => { if (d.success) loadFileList(); });
                        }
                    };
                });
                document.querySelectorAll('.btn-rename').forEach(btn => {
                    btn.onclick = () => {
                        const oldName = decodeURIComponent(btn.dataset.name);
                        const newName = prompt('请输入新文件名:', oldName);
                        if (newName && newName !== oldName) {
                            fetch('/rename/' + btn.dataset.name, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ newFilename: newName })
                            }).then(r => r.json()).then(d => {
                                if (d.success) loadFileList();
                                else alert(d.message || '重命名失败');
                            });
                        }
                    };
                });
            });
        }

        dropZone.addEventListener('click', () => fileInput.click());
        dropZone.addEventListener('dragenter', (e) => {
            e.preventDefault();
            dropZone.classList.add('dragover');
        });
        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.classList.add('dragover');
        });
        dropZone.addEventListener('dragleave', (e) => {
            e.preventDefault();
            dropZone.classList.remove('dragover');
        });
        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0) uploadFiles(files);
        });
        fileInput.addEventListener('change', () => {
            if (fileInput.files.length > 0) uploadFiles(fileInput.files);
        });

        function uploadFiles(files) {
            totalCount += files.length;
            updateCount();
            Array.from(files).forEach(file => {
                const fileId = Math.random().toString(36).substr(2, 9);
                addUploadItem(fileId, file.name);
                const formData = new FormData();
                formData.append('file', file);
                fetch('/upload', { method: 'POST', body: formData })
                    .then(res => res.json())
                    .then(data => {
                        if (data.success) {
                            updateFileStatus(fileId, 'success', '上传成功 ✓');
                            successCount++;
                            loadFileList();
                        } else {
                            updateFileStatus(fileId, 'error', '上传失败');
                        }
                    })
                    .catch(() => updateFileStatus(fileId, 'error', '上传失败'))
                    .finally(() => updateCount());
            });
        }

        function addUploadItem(id, name) {
            const item = document.createElement('div');
            item.className = 'file-item';
            item.id = 'file-' + id;
            item.innerHTML = '<div class="file-info"><div class="file-icon">📄</div><div class="file-name" title="' + name + '">' + name + '</div></div><div class="file-status uploading">上传中...</div>';
            uploadList.appendChild(item);
        }

        function updateFileStatus(id, status, text) {
            const el = document.getElementById('file-' + id);
            if (el) {
                const statusEl = el.querySelector('.file-status');
                statusEl.className = 'file-status ' + status;
                statusEl.textContent = text;
            }
        }

        function updateCount() {
            if (totalCount > 0) uploadCount.textContent = '成功: ' + successCount + ' / ' + totalCount;
        }

        loadFileList();
    </script>
</body>
</html>`;
    res.send(html);
});

app.post('/upload', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.json({ success: false, message: 'No file uploaded' });
    }
    res.json({ success: true, filename: req.file.filename });
});

app.get('/files', (req, res) => {
    fs.readdir(UPLOAD_DIR, (err, files) => {
        if (err) return res.json({ files: [] });
        const fileList = files.map(f => {
            const stats = fs.statSync(path.join(UPLOAD_DIR, f));
            return {
                name: f,
                size: stats.size,
                time: stats.mtime
            };
        }).sort((a, b) => b.time - a.time);
        res.json({ files: fileList });
    });
});

app.get('/download/:filename', (req, res) => {
    const filename = req.params.filename;
    const filepath = path.join(UPLOAD_DIR, filename);
    if (fs.existsSync(filepath)) {
        res.download(filepath, filename);
    } else {
        res.status(404).send('文件不存在');
    }
});

app.delete('/delete/:filename', (req, res) => {
    const filename = req.params.filename;
    const filepath = path.join(UPLOAD_DIR, filename);
    if (fs.existsSync(filepath)) {
        fs.unlinkSync(filepath);
        res.json({ success: true });
    } else {
        res.json({ success: false, message: '文件不存在' });
    }
});

app.post('/rename/:filename', (req, res) => {
    const oldFilename = req.params.filename;
    const newFilename = req.body.newFilename;
    if (!newFilename) {
        return res.json({ success: false, message: '新文件名不能为空' });
    }
    const oldPath = path.join(UPLOAD_DIR, oldFilename);
    const newPath = path.join(UPLOAD_DIR, newFilename);
    if (!fs.existsSync(oldPath)) {
        return res.json({ success: false, message: '文件不存在' });
    }
    if (fs.existsSync(newPath)) {
        return res.json({ success: false, message: '文件名已存在' });
    }
    fs.renameSync(oldPath, newPath);
    res.json({ success: true });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log('文件上传服务已启动: http://0.0.0.0:' + PORT);
    console.log('文件将保存到: ' + UPLOAD_DIR);
});
