import React, { useState } from 'react';
import { MeshyAIService } from '../services/MeshyAIService';

const MeshyDemo: React.FC = () => {
  const [apiKey, setApiKey] = useState('');
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const handleConfigureAPI = () => {
    if (apiKey.trim()) {
      MeshyAIService.initialize(apiKey.trim());
      localStorage.setItem('meshy_api_key', apiKey.trim());
      alert('✅ Meshy.ai API configured successfully!');
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);
    setError('');
    setResult(null);

    try {
      const modelResult = await MeshyAIService.generateModel({
        prompt: prompt.trim(),
        artStyle: 'realistic'
      });

      setResult(modelResult);
      console.log('✅ Model generated:', modelResult);
    } catch (err: any) {
      setError(MeshyAIService.getErrorMessage(err));
      console.error('❌ Generation failed:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const testFallback = async () => {
    setIsGenerating(true);
    setError('');
    setResult(null);

    try {
      const fallbackResult = await MeshyAIService.generateFallbackModel(prompt.trim() || 'dragon');
      setResult(fallbackResult);
      console.log('✅ Fallback model generated:', fallbackResult);
    } catch (err: any) {
      setError(MeshyAIService.getErrorMessage(err));
      console.error('❌ Fallback failed:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  React.useEffect(() => {
    const savedKey = localStorage.getItem('meshy_api_key');
    if (savedKey) {
      setApiKey(savedKey);
      MeshyAIService.initialize(savedKey);
    }
  }, []);

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>🎨 Meshy.ai Integration Test</h1>
      
      <div style={{ marginBottom: '30px', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
        <h3>🔑 API Configuration</h3>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
          <input
            type="password"
            placeholder="Enter Meshy.ai API key..."
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            style={{ flex: 1, padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
          />
          <button onClick={handleConfigureAPI} style={{ padding: '8px 16px', background: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            Configure
          </button>
        </div>
        <p style={{ fontSize: '14px', color: '#666', margin: 0 }}>
          Status: {MeshyAIService.isInitialized() ? '✅ Configured' : '❌ Not configured'}
        </p>
      </div>

      <div style={{ marginBottom: '30px', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
        <h3>🚀 Model Generation</h3>
        <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
          <input
            type="text"
            placeholder="Describe a 3D object (e.g., 'realistic dragon sculpture')"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            style={{ flex: 1, padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
            disabled={isGenerating}
          />
          <button 
            onClick={handleGenerate} 
            disabled={isGenerating || !prompt.trim()}
            style={{ 
              padding: '8px 16px', 
              background: isGenerating ? '#ccc' : '#28a745', 
              color: 'white', 
              border: 'none', 
              borderRadius: '4px', 
              cursor: isGenerating ? 'not-allowed' : 'pointer' 
            }}
          >
            {isGenerating ? 'Generating...' : 'Generate with Meshy.ai'}
          </button>
        </div>
        
        <button 
          onClick={testFallback} 
          disabled={isGenerating}
          style={{ 
            padding: '8px 16px', 
            background: isGenerating ? '#ccc' : '#ffc107', 
            color: 'black', 
            border: 'none', 
            borderRadius: '4px', 
            cursor: isGenerating ? 'not-allowed' : 'pointer',
            marginRight: '10px'
          }}
        >
          Test Fallback System
        </button>

        {isGenerating && (
          <div style={{ marginTop: '15px', padding: '10px', background: '#f8f9fa', borderRadius: '4px' }}>
            <p>⏳ Generating model... This may take 1-5 minutes depending on complexity.</p>
            <p style={{ fontSize: '14px', color: '#666' }}>
              Estimated time: {MeshyAIService.estimateGenerationTime(prompt)}
            </p>
          </div>
        )}
      </div>

      {error && (
        <div style={{ marginBottom: '20px', padding: '15px', background: '#f8d7da', border: '1px solid #f5c6cb', borderRadius: '4px', color: '#721c24' }}>
          <h4>❌ Error</h4>
          <p>{error}</p>
        </div>
      )}

      {result && (
        <div style={{ marginBottom: '20px', padding: '20px', background: '#d4edda', border: '1px solid #c3e6cb', borderRadius: '8px' }}>
          <h3>✅ Generation Result</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div>
              <h4>Model Info</h4>
              <p><strong>ID:</strong> {result.id}</p>
              <p><strong>Name:</strong> {result.name}</p>
              <p><strong>Status:</strong> {result.status}</p>
              <p><strong>Description:</strong> {result.description}</p>
            </div>
            <div>
              <h4>Technical Details</h4>
              <p><strong>Model URL:</strong> {result.modelUrl ? '✅ Available' : '❌ Not available'}</p>
              <p><strong>Thumbnail:</strong> {result.thumbnailUrl ? '✅ Available' : '❌ Not available'}</p>
              <p><strong>3D Object:</strong> {result.threeObject ? '✅ Loaded' : '❌ Not loaded'}</p>
              {result.threeObject && (
                <p><strong>Children:</strong> {result.threeObject.children.length} objects</p>
              )}
            </div>
          </div>
          
          {result.thumbnailUrl && (
            <div style={{ marginTop: '15px' }}>
              <h4>Preview</h4>
              <img 
                src={result.thumbnailUrl} 
                alt="Model thumbnail" 
                style={{ maxWidth: '200px', border: '1px solid #ccc', borderRadius: '4px' }}
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
          )}
        </div>
      )}

      <div style={{ padding: '20px', background: '#f8f9fa', borderRadius: '8px' }}>
        <h3>📝 Test Instructions</h3>
        <ol>
          <li>Get your Meshy.ai API key from <a href="https://meshy.ai" target="_blank" rel="noopener noreferrer">meshy.ai</a></li>
          <li>Enter the API key and click "Configure"</li>
          <li>Enter a descriptive prompt (e.g., "realistic dragon sculpture")</li>
          <li>Click "Generate with Meshy.ai" to test the API</li>
          <li>Or click "Test Fallback System" to test without API</li>
        </ol>
        
        <h4>Sample Prompts:</h4>
        <ul>
          <li>"realistic dragon sculpture"</li>
          <li>"modern sports car"</li>
          <li>"medieval castle with towers"</li>
          <li>"cute cartoon robot"</li>
          <li>"ancient greek statue"</li>
        </ul>
      </div>
    </div>
  );
};

export default MeshyDemo;