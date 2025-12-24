// Safe test function for Meshy.ai API - validates before making paid calls
import { MeshyAIService } from '../services/MeshyAIService';

export const safeMeshyTest = {
  // Step 1: Validate API key format
  validateApiKey(): boolean {
    const apiKey = process.env.REACT_APP_MESHY_API_KEY || localStorage.getItem('meshy_api_key');
    
    if (!apiKey) {
      console.error('❌ No API key found');
      return false;
    }
    
    if (apiKey === 'your_actual_meshy_api_key_here' || apiKey === 'api') {
      console.error('❌ Please replace with actual Meshy.ai API key');
      return false;
    }
    
    if (!apiKey.startsWith('msy_')) {
      console.error('❌ Invalid API key format. Should start with "msy_"');
      return false;
    }
    
    console.log('✅ API key format is valid');
    return true;
  },

  // Step 2: Test API connection without generating model
  async testConnection(): Promise<boolean> {
    if (!this.validateApiKey()) return false;
    
    MeshyAIService.initialize();
    
    if (!MeshyAIService.isInitialized()) {
      console.error('❌ Service not initialized');
      return false;
    }
    
    try {
      // Test with GET request to check API access (doesn't cost money)
      const response = await fetch('https://api.meshy.ai/v2/text-to-3d', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${process.env.REACT_APP_MESHY_API_KEY || localStorage.getItem('meshy_api_key')}`,
        },
      });
      
      if (response.status === 401) {
        console.error('❌ Invalid API key - 401 Unauthorized');
        return false;
      }
      
      if (response.status === 403) {
        console.error('❌ API access forbidden - 403');
        return false;
      }
      
      console.log('✅ API connection successful');
      return true;
      
    } catch (error) {
      console.error('❌ Connection test failed:', error);
      return false;
    }
  },

  // Step 3: Validate request before sending
  validateRequest(prompt: string): boolean {
    if (!prompt || prompt.trim().length === 0) {
      console.error('❌ Empty prompt');
      return false;
    }
    
    if (prompt.trim().length < 3) {
      console.error('❌ Prompt too short');
      return false;
    }
    
    if (prompt.trim().length > 500) {
      console.error('❌ Prompt too long (max 500 characters)');
      return false;
    }
    
    console.log('✅ Request validation passed');
    return true;
  },

  // Step 4: Safe test with confirmation
  async safeTest(prompt: string = 'simple cube'): Promise<boolean> {
    console.log('🧪 Starting safe Meshy.ai test...');
    
    // Validate everything first
    if (!this.validateApiKey()) return false;
    if (!await this.testConnection()) return false;
    if (!this.validateRequest(prompt)) return false;
    
    console.log('⚠️  WARNING: This will make a PAID API call!');
    console.log('💰 Cost: ~$0.10 per generation');
    console.log('🎯 Prompt:', prompt);
    
    // In production, you'd want user confirmation here
    console.log('✅ All validations passed. Ready for paid API call.');
    console.log('💡 Call MeshyAIService.generateModel() when ready');
    
    return true;
  }
};

// Add to window for console testing
(window as any).safeMeshyTest = safeMeshyTest;