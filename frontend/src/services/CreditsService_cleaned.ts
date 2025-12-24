// CreditsService.ts - Service quản lý hệ thống xu (CLEANED VERSION)
import { supabase } from "../lib/supabase";

export type CreditTransaction = {
  id: string;
  user_id: string;
  type: 'purchase' | 'usage' | 'bonus' | 'refund';
  amount: number;
  description: string;
  service_type?: 'groq' | 'meshy' | 'bonus';
  created_at: string;
  metadata?: any;
};

export class CreditsService {
  /**
   * Lấy số xu hiện tại của user
   */
  static async getCurrentUserCredits(): Promise<number> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return 0;

      const { data, error } = await supabase
        .from('user_profiles')
        .select('credits')
        .eq('id', user.id)
        .single();

      if (error) throw error;
      return data?.credits || 0;
    } catch (error) {
      console.error('Error getting user credits:', error);
      return 0;
    }
  }

  /**
   * Kiểm tra và trừ xu khi sử dụng service
   */
  static async deductCredits(
    amount: number, 
    serviceType: 'groq' | 'meshy', 
    description: string
  ): Promise<boolean> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase.rpc('deduct_credits', {
        p_user_id: user.id,
        p_amount: amount,
        p_service_type: serviceType,
        p_description: description
      });

      if (error) throw error;
      return data === true;
    } catch (error) {
      console.error('Error deducting credits:', error);
      return false;
    }
  }

  /**
   * Cộng xu trực tiếp (demo mode)
   */
  static async addCredits(amount: number, description: string = 'Direct credit purchase'): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Sử dụng function đã tồn tại
      const { error } = await supabase.rpc('add_credits', {
        p_user_id: user.id,
        p_amount: amount,
        p_description: description
      });

      if (error) throw error;

      console.log(`✅ Added ${amount} credits successfully`);
      
      // Trigger credits update event
      window.dispatchEvent(new Event('creditsUpdated'));
    } catch (error) {
      console.error('Error adding credits:', error);
      throw error;
    }
  }

  /**
   * Lấy lịch sử giao dịch credit (cho admin)
   */
  static async getCreditTransactions(limit: number = 100): Promise<any[]> {
    try {
      // Lấy transactions trước
      const { data: transactions, error: transError } = await supabase
        .from('credit_transactions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit) as { data: any[] | null, error: any };

      if (transError) throw transError;
      if (!transactions || transactions.length === 0) return [];

      // Lấy user profiles riêng
      const userIds = [...new Set(transactions.map(t => t.user_id))];
      const { data: profiles, error: profileError } = await supabase
        .from('user_profiles')
        .select('id, email, full_name')
        .in('id', userIds) as { data: any[] | null, error: any };

      if (profileError) throw profileError;

      // Kết hợp data
      const result = transactions.map(transaction => ({
        ...transaction,
        user_profiles: profiles?.find(p => p.id === transaction.user_id)
      }));

      return result;
    } catch (error) {
      console.error('Error getting credit transactions:', error);
      return [];
    }
  }

  /**
   * Lấy dữ liệu biểu đồ credit purchases theo ngày
   */
  static async getDailyPurchaseStats(days: number = 7): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from('credit_transactions')
        .select('amount, created_at')
        .eq('type', 'purchase')
        .gte('created_at', new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString())
        .order('created_at', { ascending: true }) as { data: any[] | null, error: any };

      if (error) throw error;

      // Group by date
      const dailyStats: { [key: string]: number } = {};
      
      data?.forEach(transaction => {
        const date = new Date(transaction.created_at).toISOString().split('T')[0];
        dailyStats[date] = (dailyStats[date] || 0) + transaction.amount;
      });

      // Convert to array format for chart
      const result = Object.entries(dailyStats).map(([date, amount]) => ({
        date,
        amount,
        formattedDate: new Date(date).toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric' 
        })
      }));

      return result;
    } catch (error) {
      console.error('Error getting daily purchase stats:', error);
      return [];
    }
  }

  /**
   * Lấy thống kê credit cho admin
   */
  static async getCreditStats(): Promise<any> {
    try {
      const { data, error } = await supabase
        .from('credit_transactions')
        .select('type, amount, created_at') as { data: any[] | null, error: any };

      if (error) throw error;

      const stats = {
        totalPurchases: 0,
        totalUsage: 0,
        totalTransactions: data?.length || 0,
        recentTransactions: data?.slice(0, 10) || []
      };

      data?.forEach(transaction => {
        if (transaction.type === 'purchase') {
          stats.totalPurchases += transaction.amount;
        } else if (transaction.type === 'usage') {
          stats.totalUsage += Math.abs(transaction.amount);
        }
      });

      return stats;
    } catch (error) {
      console.error('Error getting credit stats:', error);
      return {
        totalPurchases: 0,
        totalUsage: 0,
        totalTransactions: 0,
        recentTransactions: []
      };
    }
  }

  /**
   * Lấy lịch sử giao dịch xu của user
   */
  static async getUserCreditTransactions(): Promise<CreditTransaction[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      const { data, error } = await supabase
        .from('credit_transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      return data as CreditTransaction[];
    } catch (error) {
      console.error('Error getting credit transactions:', error);
      return [];
    }
  }

  /**
   * Admin: Cộng xu cho user cụ thể
   */
  static async addCreditsForUser(userId: string, amount: number, description: string): Promise<void> {
    try {
      const { error } = await supabase.rpc('add_credits', {
        p_user_id: userId,
        p_amount: amount,
        p_description: description
      });

      if (error) throw error;
    } catch (error) {
      console.error('Error adding credits for user:', error);
      throw error;
    }
  }

  /**
   * Kiểm tra đủ xu để sử dụng service
   */
  static async canUseService(serviceType: 'groq' | 'meshy'): Promise<{ canUse: boolean; currentCredits: number; requiredCredits: number }> {
    const requiredCredits = serviceType === 'groq' ? 5 : 10;
    const currentCredits = await this.getCurrentUserCredits();
    
    return {
      canUse: currentCredits >= requiredCredits,
      currentCredits,
      requiredCredits
    };
  }
}