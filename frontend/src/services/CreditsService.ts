// CreditsService.ts - Service quản lý hệ thống xu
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

export type CreditPackage = {
  id: string;
  name: string;
  credits: number;
  price_usd: number;
  bonus_credits: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type CreditRevenueStats = {
  month: string;
  total_purchases: number;
  total_credits_sold: number;
  total_revenue_usd: number;
  avg_purchase_amount: number;
};

export type UpgradeRequestWithCredits = {
  id: string;
  user_id: string;
  amount: number;
  payment_method: string;
  package_id?: string;
  credits_amount?: number;
  status: string;
  admin_note?: string;
  created_at: string;
  processed_at?: string;
  processed_by?: string;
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
   * Lấy danh sách gói nạp xu
   */
  static async getCreditPackages(): Promise<CreditPackage[]> {
    try {
      const { data, error } = await supabase
        .from('credit_packages')
        .select('*')
        .eq('is_active', true)
        .order('price_usd', { ascending: true });

      if (error) throw error;
      return data as CreditPackage[];
    } catch (error) {
      console.error('Error getting credit packages:', error);
      return [];
    }
  }

  /**
   * Tạo yêu cầu nạp xu
   */
  static async createCreditPurchaseRequest(packageId: string): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Lấy thông tin package
      const { data: package_info, error: packageError } = await supabase
        .from('credit_packages')
        .select('*')
        .eq('id', packageId)
        .single();

      if (packageError) throw packageError;

      const totalCredits = package_info.credits + package_info.bonus_credits;

      // Tạo upgrade request
      const { error } = await supabase
        .from('upgrade_requests')
        .insert({
          user_id: user.id,
          amount: package_info.price_usd,
          payment_method: 'Credit Purchase',
          package_id: packageId,
          credits_amount: totalCredits
        });

      if (error) throw error;

      // Thông báo cho user
      await supabase
        .from('notifications')
        .insert({
          user_id: user.id,
          title: 'Credit Purchase Request Submitted',
          message: `Your request to purchase ${totalCredits} credits for $${package_info.price_usd} has been submitted. We'll process it within 24 hours.`,
          type: 'info'
        });
    } catch (error) {
      console.error('Error creating credit purchase request:', error);
      throw error;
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
   * Admin: Lấy thống kê doanh thu xu
   */
  static async getCreditRevenueStats(): Promise<CreditRevenueStats[]> {
    try {
      const { data, error } = await supabase
        .from('credit_revenue_stats')
        .select('*')
        .limit(12);

      if (error) throw error;
      return data as CreditRevenueStats[];
    } catch (error) {
      console.error('Error getting credit revenue stats:', error);
      return [];
    }
  }

  /**
   * Admin: Xử lý yêu cầu nạp xu
   */
  static async processCreditPurchase(
    requestId: string, 
    status: 'approved' | 'rejected',
    adminNote?: string
  ): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Lấy thông tin request (không join với credit_packages để tránh lỗi type)
      const { data: request, error: fetchError } = await supabase
        .from('upgrade_requests')
        .select('*')
        .eq('id', requestId)
        .single();

      if (fetchError) throw fetchError;
      if (!request) throw new Error('Request not found');

      const typedRequest = request as UpgradeRequestWithCredits;

      // Cập nhật request
      const { error: updateError } = await supabase
        .from('upgrade_requests')
        .update({
          status,
          admin_note: adminNote || null,
          processed_at: new Date().toISOString(),
          processed_by: user.id
        })
        .eq('id', requestId);

      if (updateError) throw updateError;

      if (status === 'approved' && typedRequest.credits_amount && typedRequest.credits_amount > 0) {
        // Cộng xu cho user
        await this.addCreditsForUser(
          typedRequest.user_id, 
          typedRequest.credits_amount,
          `Credit purchase approved: ${typedRequest.credits_amount} credits`
        );

        // Thông báo cho user
        await supabase
          .from('notifications')
          .insert({
            user_id: typedRequest.user_id,
            title: 'Credit Purchase Approved! 🎉',
            message: `Your credit purchase has been approved! ${typedRequest.credits_amount} credits have been added to your account.`,
            type: 'success',
            created_by: user.id
          });
      } else if (status === 'rejected') {
        // Thông báo từ chối
        await supabase
          .from('notifications')
          .insert({
            user_id: typedRequest.user_id,
            title: 'Credit Purchase Rejected',
            message: `Your credit purchase request has been rejected. ${adminNote ? `Reason: ${adminNote}` : 'Please contact admin for more details.'}`,
            type: 'warning',
            created_by: user.id
          });
      }
    } catch (error) {
      console.error('Error processing credit purchase:', error);
      throw error;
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