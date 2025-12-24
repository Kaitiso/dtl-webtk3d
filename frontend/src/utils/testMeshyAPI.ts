// Quick test function for Meshy.ai API
import { MeshyAIService } from '../services/MeshyAIService';

export const testMeshyAPI = async () => {
  console.log('🧪 Testing Meshy.ai API...');
  
  // Initialize service
  MeshyAIService.initialize();
  
  // Check if initialized
  const isInitialized = MeshyAIService.isInitialized();
  console.log('📊 API Initialized:', isInitialized);
  
  if (!isInitialized) {
    console.log('❌ API not configured. Check your .env file or localStorage.');
    console.log('🔄 Testing fallback system instead...');
    
    try {
      const fallbackResult = await MeshyAIService.generateFallbackModel('test cube');
      console.log('✅ Fallback system works!', fallbackResult);
      return 'fallback';
    } catch (fallbackError) {
      console.error('❌ Fallback also failed:', fallbackError);
      return false;
    }
  }
  
  // Just test initialization for now, not actual API call
  console.log('✅ Meshy.ai API is configured and ready!');
  console.log('💡 Try using the chat bot to generate a model.');
  return true;
};

// Add to window for easy testing in console
(window as any).testMeshyAPI = testMeshyAPI;