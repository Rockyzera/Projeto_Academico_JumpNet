// Tente usar o serviço do Cloudflare, que é muito otimizado
export const checkConnectionLatency = async (): Promise<number> => {
  const start = Date.now();
  try {
    // A Cloudflare tem servidores em São Paulo, o teste será muito mais rápido
    const response = await fetch('https://cloudflare.com/cdn-cgi/trace', {
      method: 'GET',
    });
    
    if (response.ok) {
      return Date.now() - start;
    }
    return -1;
  } catch (error) {
    return -1;
  }
};

export const measureDownloadSpeed = async (): Promise<number> => {
  // Usamos um arquivo de 5MB como teste
  const downloadUrl = 'https://speed.cloudflare.com/__down?bytes=5000000&cache=' + Date.now();
  
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    const startTime = Date.now();

    xhr.open('GET', downloadUrl, true);
    
    xhr.onprogress = (event) => {
      // Se quiser mostrar o progresso real, você pode capturar aqui
    };

    xhr.onload = () => {
      const durationSeconds = (Date.now() - startTime) / 1000;
      const bitsLoaded = 5000000 * 8; // 5MB em bits
      const speedMbps = (bitsLoaded / durationSeconds) / 1000000; // Mbps
      resolve(Number(speedMbps.toFixed(2)));
    };

    xhr.onerror = () => resolve(0);
    xhr.send();
  });
};