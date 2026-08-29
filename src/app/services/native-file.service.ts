import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';

@Injectable({ providedIn: 'root' })
export class NativeFileService {

  isNative(): boolean {
    return Capacitor.isNativePlatform();
  }

  private async checkAndRequestPermissions(): Promise<boolean> {
    const status = await Filesystem.checkPermissions();
    if (status.publicStorage === 'granted') return true;
    const request = await Filesystem.requestPermissions();
    return request.publicStorage === 'granted';
  }

  async saveBinary(filename: string, data: Uint8Array): Promise<string | null> {
    if (!this.isNative()) {
      this.browserDownloadBinary(filename, data);
      return null;
    }
    try {
      const granted = await this.checkAndRequestPermissions();
      if (!granted) throw new Error('Permiso de almacenamiento denegado');
      const base64 = this.uint8ToBase64(data);
      const result = await Filesystem.writeFile({
        path: filename,
        data: base64,
        directory: Directory.Documents,
      });
      return result.uri;
    } catch (err) {
      console.error('[NativeFileService] saveBinary failed:', err);
      this.showError();
      return null;
    }
  }

  async saveText(filename: string, text: string): Promise<string | null> {
    if (!this.isNative()) {
      this.browserDownloadText(filename, text);
      return null;
    }
    try {
      const granted = await this.checkAndRequestPermissions();
      if (!granted) throw new Error('Permiso de almacenamiento denegado');
      const result = await Filesystem.writeFile({
        path: filename,
        data: text,
        directory: Directory.Documents,
        encoding: Encoding.UTF8,
      });
      return result.uri;
    } catch (err) {
      console.error('[NativeFileService] saveText failed:', err);
      this.showError();
      return null;
    }
  }

  private showError(): void {
    window.alert('No se pudo guardar el archivo. Verifica los permisos de almacenamiento.');
  }

  private browserDownloadBinary(filename: string, data: Uint8Array): void {
    const blob = new Blob([data], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }

  private browserDownloadText(filename: string, text: string): void {
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }

  private uint8ToBase64(data: Uint8Array): string {
    let binary = '';
    data.forEach(b => binary += String.fromCharCode(b));
    return btoa(binary);
  }
}
