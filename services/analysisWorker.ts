import { AnalysisResult, SocialPost, ScanMode } from '../types';
import { analyzeMedia } from './mediaAnalyzer';
import { analysisCache } from './lruCache';

// Types for the Queue
interface Task {
  url: string;
  simulationType: SocialPost['simulationType'];
  mode: ScanMode;
  resolve: (value: AnalysisResult) => void;
  reject: (reason?: any) => void;
}

export interface WorkerStats {
  activeThreads: number;
  queueDepth: number;
  cacheHits: number;
  totalProcessed: number;
}

class AnalysisWorkerBridge {
  private queue: Task[] = [];
  private activeThreads = 0;
  private readonly MAX_CONCURRENCY = 2;
  private stats: WorkerStats = {
    activeThreads: 0,
    queueDepth: 0,
    cacheHits: 0,
    totalProcessed: 0
  };
  private listeners: ((stats: WorkerStats) => void)[] = [];

  // Schedule a task
  public schedule(
    url: string, 
    simulationType: SocialPost['simulationType'],
    mode: ScanMode = 'local'
  ): Promise<AnalysisResult> {
    return new Promise((resolve, reject) => {
      // 1. Check Cache
      const cached = analysisCache.get(url);
      
      if (cached) {
        // INTELLIGENT CACHING:
        // If we want LOCAL, and have ANY cached result -> Return it.
        // If we want CLOUD, and have CLOUD result -> Return it.
        // If we want CLOUD, but only have LOCAL result -> Ignore cache, proceed to processing.
        
        if (mode === 'local' || (mode === 'cloud' && cached.scanMode === 'cloud')) {
          this.stats.cacheHits++;
          this.notifyListeners();
          resolve(cached);
          return;
        }
      }

      // 2. Add to Queue
      this.queue.push({ url, simulationType, mode, resolve, reject });
      this.stats.queueDepth = this.queue.length;
      this.notifyListeners();

      // 3. Try to Process
      this.processNext();
    });
  }

  // Internal Processor
  private async processNext() {
    if (this.activeThreads >= this.MAX_CONCURRENCY || this.queue.length === 0) {
      return;
    }

    const task = this.queue.shift(); 
    if (!task) return;

    this.activeThreads++;
    this.stats.activeThreads = this.activeThreads;
    this.stats.queueDepth = this.queue.length;
    this.notifyListeners();

    try {
      const result = await analyzeMedia(task.url, task.simulationType, task.mode);
      
      // Cache the result (Cloud results will overwrite Local results in the LRU)
      analysisCache.set(task.url, result);
      
      this.stats.totalProcessed++;
      task.resolve(result);
    } catch (error) {
      task.reject(error);
    } finally {
      this.activeThreads--;
      this.stats.activeThreads = this.activeThreads;
      this.notifyListeners();
      this.processNext();
    }
  }

  public subscribe(listener: (stats: WorkerStats) => void) {
    this.listeners.push(listener);
    listener({ ...this.stats }); 
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners() {
    const statsCopy = { ...this.stats };
    this.listeners.forEach(l => l(statsCopy));
  }
}

export const analysisWorker = new AnalysisWorkerBridge();