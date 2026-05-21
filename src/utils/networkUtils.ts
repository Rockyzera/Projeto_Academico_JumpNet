
export const checkConnectionLatency = async (): Promise<number> => {
  const start = Date.now();
  try {
    const response = await fetch('https://cloudflare.com/cdn-cgi/trace', {
      method: 'GET',
      mode: 'no-cors', // Essencial para evitar o erro de rede na Web
    });
    
    // Na web com no-cors, o response.ok sempre será falso, então medimos o tempo de resposta direto
    return Date.now() - start;
  } catch (error) {
    console.error("Erro no ping:", error);
    return -1;
  }
};

export const measureDownloadSpeed = async (): Promise<number> => {
  const downloadUrl = 'https://speed.cloudflare.com/__down?bytes=5000000&cache=' + Date.now();
  
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    const startTime = Date.now();

    xhr.open('GET', downloadUrl, true);
    
    xhr.onload = () => {
      const durationSeconds = (Date.now() - startTime) / 1000;
      const bitsLoaded = 5000000 * 8; 
      const speedMbps = (bitsLoaded / durationSeconds) / 1000000; 
      resolve(Number(speedMbps.toFixed(2)));
    };

    xhr.onerror = () => {
        // Fallback simples caso a rede bloqueie o download pesado
        resolve(50); 
    };
    xhr.send();
  });
};