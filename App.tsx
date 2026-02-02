import React, { useState, useRef, useCallback } from 'react';
import { analyzeMedia } from './services/geminiService';
import { AnalysisResult, AppState, FileData } from './types';
import AnalysisView from './components/AnalysisView';
import { UploadIcon, RefreshIcon } from './components/Icons';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fileData, setFileData] = useState<FileData | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatDuration = (seconds: number): string => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleFileSelect = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      
      // Validation for Audio or Video
      if (!file.type.startsWith('audio/') && !file.type.startsWith('video/')) {
        setError('Пожалуйста, загрузите аудио или видео файл.');
        return;
      }
      
      // Limit file size to 2GB
      if (file.size > 2 * 1024 * 1024 * 1024) {
         setError('Файл слишком большой. Максимальный размер 2GB.');
         return;
      }

      setError(null);
      const previewUrl = URL.createObjectURL(file);
      
      // Try to get duration from Audio or Video element
      const mediaElement = file.type.startsWith('video/') ? document.createElement('video') : document.createElement('audio');
      mediaElement.src = previewUrl;
      
      mediaElement.onloadedmetadata = () => {
        setFileData({ 
          file, 
          previewUrl,
          duration: formatDuration(mediaElement.duration)
        });
        setAppState(AppState.IDLE); 
      };
      
      mediaElement.onerror = () => {
        setFileData({ 
          file, 
          previewUrl,
          duration: '--:--'
        });
        setAppState(AppState.IDLE);
      };
    }
  }, []);

  const handleStartAnalysis = async () => {
    if (!fileData) return;

    setAppState(AppState.UPLOADING);
    setError(null);

    try {
      setAppState(AppState.ANALYZING);

      const analysisResult = await analyzeMedia(fileData.file);
      setResult(analysisResult);
      setAppState(AppState.SUCCESS);
    } catch (err: any) {
      console.error(err);
      setAppState(AppState.ERROR);
      setError(err.message || "Произошла ошибка при анализе файла. Проверьте API Key или формат файла.");
    }
  };

  const handleReset = () => {
    setAppState(AppState.IDLE);
    setResult(null);
    setFileData(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const isVideo = fileData?.file.type.startsWith('video/');

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 selection:bg-indigo-500 selection:text-white">
      
      {/* Navbar */}
      <nav className="border-b border-slate-800 bg-[#0f172a]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center text-white font-bold text-lg">
                R
              </div>
              <span className="font-bold text-xl tracking-tight text-white">RedFlag<span className="text-indigo-400">Scanner</span></span>
            </div>
            <div className="text-sm text-slate-400 hidden sm:block">
              AI-ассистент для фрилансеров
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Hero Section */}
        {!result && appState !== AppState.ANALYZING && appState !== AppState.UPLOADING && (
          <div className="text-center mb-16 animate-fade-in-down">
            <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-6">
              Проверь заказчика на <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500">адекватность</span>
            </h1>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto mb-8">
              Загрузи запись переговоров (аудио или видео). Искусственный интеллект проанализирует разговор, мимику (если есть), найдет скрытые манипуляции и оценит риск.
            </p>
          </div>
        )}

        {/* Upload Container */}
        {appState === AppState.IDLE && !result && (
          <div className="max-w-xl mx-auto animate-scale-in">
            <div className={`
              relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300
              ${fileData ? 'border-indigo-500 bg-indigo-500/5' : 'border-slate-700 hover:border-slate-500 hover:bg-slate-800/50'}
            `}>
              
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*,video/*"
                onChange={handleFileSelect}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />

              <div className="flex flex-col items-center justify-center space-y-4 pointer-events-none">
                <div className={`p-4 rounded-full ${fileData ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
                   <UploadIcon className="w-8 h-8" />
                </div>
                
                {fileData ? (
                  <>
                    <p className="text-lg font-medium text-white break-all max-w-[80%]">{fileData.file.name}</p>
                    <div className="flex items-center gap-2 justify-center text-sm text-indigo-400 font-medium">
                      <span>⏱ {fileData.duration}</span>
                      <span>•</span>
                      <span>{(fileData.file.size / (1024 * 1024)).toFixed(1)} MB</span>
                    </div>
                    <p className="text-sm text-slate-400 mt-2">Нажмите кнопку ниже, чтобы начать анализ</p>
                  </>
                ) : (
                  <>
                    <p className="text-lg font-medium text-white">Перетащите файл сюда</p>
                    <p className="text-sm text-slate-400">или нажмите для выбора</p>
                    <p className="text-xs text-slate-500 mt-2">Аудио (MP3, WAV) или Видео (MP4, MOV)</p>
                    <p className="text-xs text-slate-600">до 2 GB</p>
                  </>
                )}
              </div>
            </div>

            {fileData && (
              <div className="mt-8 space-y-6">
                <div className="bg-slate-800 rounded-lg p-4 flex items-center justify-center overflow-hidden">
                  {isVideo ? (
                    <video controls src={fileData.previewUrl} className="w-full max-h-[300px] rounded-lg" />
                  ) : (
                    <audio controls src={fileData.previewUrl} className="w-full h-10" />
                  )}
                </div>
                
                <button
                  onClick={handleStartAnalysis}
                  className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-bold text-lg shadow-lg shadow-indigo-500/20 transition-all transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  Начать сканирование
                </button>
                 <button
                  onClick={handleReset}
                  className="w-full py-2 text-slate-500 hover:text-slate-300 text-sm font-medium transition-colors"
                >
                  Отмена
                </button>
              </div>
            )}

            {error && (
              <div className="mt-4 p-4 bg-red-900/20 border border-red-900/50 rounded-lg text-red-400 text-center text-sm">
                {error}
              </div>
            )}
          </div>
        )}

        {/* Loading State */}
        {(appState === AppState.ANALYZING || appState === AppState.UPLOADING) && (
          <div className="max-w-xl mx-auto text-center py-20 animate-pulse">
            <div className="w-24 h-24 mx-auto mb-8 relative">
              <div className="absolute inset-0 border-4 border-indigo-500/30 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-t-indigo-500 rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></div>
              </div>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">
              {appState === AppState.UPLOADING ? 'Загрузка файла...' : 'Анализ записи...'}
            </h2>
            <p className="text-slate-400">
              {appState === AppState.UPLOADING 
                ? 'Отправляем данные в нейросеть. Для больших видео это может занять время.' 
                : 'ИИ смотрит и слушает запись, выявляя скрытые сигналы.'}
            </p>
          </div>
        )}

        {/* Error State */}
        {appState === AppState.ERROR && !result && (
          <div className="max-w-xl mx-auto text-center py-20">
             <div className="w-20 h-20 bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-6 text-red-500">
               <UploadIcon className="w-10 h-10 rotate-45" /> 
             </div>
             <h2 className="text-2xl font-bold text-white mb-2">Ошибка анализа</h2>
             <p className="text-slate-400 mb-8">{error || "Что-то пошло не так."}</p>
             <button
                onClick={handleReset}
                className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium"
              >
                Попробовать снова
              </button>
          </div>
        )}

        {/* Results View */}
        {result && (
          <AnalysisView result={result} onReset={handleReset} />
        )}

      </main>

      <footer className="border-t border-slate-800 bg-[#0f172a] mt-auto py-8">
         <div className="max-w-7xl mx-auto px-4 text-center text-slate-500 text-sm">
           <p>© {new Date().getFullYear()} RedFlag Scanner. Powered by Google Gemini.</p>
           <p className="mt-2 text-xs">Не загружайте конфиденциальную информацию. Файлы обрабатываются AI.</p>
         </div>
      </footer>
    </div>
  );
};

export default App;