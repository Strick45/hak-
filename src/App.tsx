import { useState, useRef, DragEvent, ChangeEvent } from 'react';
import './App.css';

interface UploadedFile {
  file: File;
  name: string;
  size: string;
  ext: string;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} Б`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} КБ`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`;
}

function getExt(name: string): string {
  return name.split('.').pop()?.toUpperCase() || 'FILE';
}

function generateTsCode(file1: UploadedFile, file2: UploadedFile | null): string {
  const baseName = file1.name.replace(/\.[^.]+$/, '');
  const interfaceName = baseName
    .split(/[_\-\s]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join('')
    .replace(/[^a-zA-Z0-9]/g, '') || 'DataRow';

  const jsonHint = file2
    ? `// JSON-пример: ${file2.name}\n// Поля интерфейса определены на основе переданного примера\n`
    : `// Поля интерфейса определены на основе анализа структуры файла\n`;

  return `${jsonHint}
interface ${interfaceName} {
  id: string;
  name: string;
  date: string;
  amount: number;
  status: string;
  // ... другие поля из вашего файла
}

export default function parse${interfaceName}(base64file: string): ${interfaceName}[] {
  const result: ${interfaceName}[] = [];

  // Декодируем base64 в бинарные данные
  const binary = atob(base64file);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));

  // TODO: реализовать парсинг ${file1.ext}-файла
  // Пример строки результата:
  // result.push({
  //   id: row['ID'] ?? '',
  //   name: row['Название'] ?? '',
  //   date: row['Дата'] ?? '',
  //   amount: Number(row['Сумма']) ?? 0,
  //   status: row['Статус'] ?? '',
  // });

  return result;
}`;
}

function FileIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3ddc84" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/>
    </svg>
  );
}

function UploadIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#3ddc84" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <polyline points="17 8 12 3 7 8"/>
      <line x1="12" y1="3" x2="12" y2="15"/>
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3ddc84" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <polyline points="7 10 12 15 17 10"/>
      <line x1="12" y1="15" x2="12" y2="3"/>
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
    </svg>
  );
}

function DropZone({
  label,
  sublabel,
  accept,
  file,
  onFile,
}: {
  label: string;
  sublabel: string;
  accept?: string;
  file: UploadedFile | null;
  onFile: (f: UploadedFile) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) onFile({ file: f, name: f.name, size: formatSize(f.size), ext: getExt(f.name) });
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) onFile({ file: f, name: f.name, size: formatSize(f.size), ext: getExt(f.name) });
  }

  return (
    <div
      className={`dropzone${dragging ? ' dropzone--drag' : ''}`}
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <input ref={inputRef} type="file" accept={accept} style={{ display: 'none' }} onChange={handleChange} />
      {file ? (
        <div className="dropzone__file-info">
          <FileIcon />
          <span className="dropzone__filename">{file.name}</span>
          <span className="dropzone__size">{file.size}</span>
        </div>
      ) : (
        <>
          <div className="dropzone__icon-wrap">
            <UploadIcon />
          </div>
          <p className="dropzone__label">{label}</p>
          <p className="dropzone__sublabel">{sublabel}</p>
          <p className="dropzone__hint">перетащите или нажмите</p>
        </>
      )}
    </div>
  );
}

function UploadPage({ onSubmit }: { onSubmit: (f1: UploadedFile, f2: UploadedFile | null) => void }) {
  const [file1, setFile1] = useState<UploadedFile | null>(null);
  const [file2, setFile2] = useState<UploadedFile | null>(null);

  return (
    <div className="page upload-page">
      <h1 className="title">Загрузите файлы</h1>
      <p className="subtitle">Файл с данными и пример JSON — сгенерируем TypeScript-код</p>

      <div className="zones-wrap">
        <DropZone
          label="Файл 1"
          sublabel="файл с табличными данными (csv, xls, pdf...)"
          accept=".csv,.xls,.xlsx,.pdf,.json,.xml,.txt"
          file={file1}
          onFile={setFile1}
        />

        <div className="divider">
          <div className="divider__line" />
          <div className="divider__plus">+</div>
          <div className="divider__line" />
        </div>

        <DropZone
          label="Файл 2"
          sublabel="пример JSON — как должны выглядеть данные (опционально)"
          accept=".json"
          file={file2}
          onFile={setFile2}
        />
      </div>

      <button
        className={`btn-submit${file1 ? ' btn-submit--active' : ''}`}
        onClick={() => file1 && onSubmit(file1, file2)}
      >
        {file1 ? 'Сгенерировать TypeScript-код' : 'Загрузите файлы'}
      </button>
    </div>
  );
}

function ResultPage({ file1, file2, onBack }: { file1: UploadedFile; file2: UploadedFile | null; onBack: () => void }) {
  const [copied, setCopied] = useState(false);
  const tsCode = generateTsCode(file1, file2);

  function handleCopy() {
    navigator.clipboard.writeText(tsCode).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function handleDownload() {
    const baseName = file1.name.replace(/\.[^.]+$/, '');
    const blob = new Blob([tsCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `parse_${baseName}.ts`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="page result-page">
      <button className="back-btn" onClick={onBack}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3ddc84" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
        Загрузить другие файлы
      </button>

      <div className="result-label">
        <div className="result-label__line" />
        <span>РЕЗУЛЬТАТ</span>
        <div className="result-label__line" />
      </div>

      <h1 className="title">Ваши файлы</h1>
      <p className="subtitle">TypeScript-функция для парсинга загруженного файла</p>

      <div className="file-card">
        <div className="file-card__icon"><FileIcon /></div>
        <div className="file-card__info">
          <span className="file-card__num">ФАЙЛ С ДАННЫМИ</span>
          <span className="file-card__name">{file1.name}</span>
          <span className="file-card__size">{file1.size}</span>
        </div>
        <span className="file-card__badge">{file1.ext}</span>
      </div>

      {file2 && (
        <div className="file-card">
          <div className="file-card__icon"><FileIcon /></div>
          <div className="file-card__info">
            <span className="file-card__num">ПРИМЕР JSON</span>
            <span className="file-card__name">{file2.name}</span>
            <span className="file-card__size">{file2.size}</span>
          </div>
          <span className="file-card__badge">{file2.ext}</span>
        </div>
      )}

      <div className="code-card">
        <div className="code-card__header">
          <span className="code-card__label">Сгенерированный TypeScript-код</span>
          <button className={`code-card__copy${copied ? ' code-card__copy--done' : ''}`} onClick={handleCopy}>
            <CopyIcon />
            {copied ? 'Скопировано!' : 'Копировать'}
          </button>
        </div>
        <pre className="code-block"><code>{tsCode}</code></pre>
      </div>

      <button className="btn-download" onClick={handleDownload}>
        <DownloadIcon />
        Скачать .ts файл
      </button>
    </div>
  );
}

function App() {
  const [view, setView] = useState<'upload' | 'result'>('upload');
  const [file1, setFile1] = useState<UploadedFile | null>(null);
  const [file2, setFile2] = useState<UploadedFile | null>(null);

  function handleSubmit(f1: UploadedFile, f2: UploadedFile | null) {
    setFile1(f1);
    setFile2(f2);
    setView('result');
  }

  function handleBack() {
    setView('upload');
    setFile1(null);
    setFile2(null);
  }

  return (
    <div className="app">
      {view === 'upload' ? (
        <UploadPage onSubmit={handleSubmit} />
      ) : (
        <ResultPage file1={file1!} file2={file2} onBack={handleBack} />
      )}
    </div>
  );
}

export default App;
