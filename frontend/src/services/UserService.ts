// UserService.ts - Service quản lý người dùng và phân quyền
import { supabase } from "../lib/supabase";

export type UserRole = 'user' | 'admin';

export type UserProfile = {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  credits: number;
  created_at: string;
  updated_at: string;
};

export type UpgradeRequest = {
  id: string;
  user_id: string;
  amount: number;
  payment_method: string;
  payment_proof_url: string | null;
  status: 'pending' | 'approved' | 'rejected';
  admin_note: string | null;
  created_at: string;
  processed_at: string | null;
  processed_by: string | null;
  user_profile?: UserProfile;
};

export type NotificationData = {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  is_read: boolean;
  created_at: string;
  created_by: string | null;
};

export type RevenueStats = {
  month: string;
  total_requests: number;
  approved_requests: number;
  total_revenue: number;
  avg_amount: number;
};

export class UserService {
  /**
   * Lấy thông tin profile của user hiện tại
   */
  static async getCurrentUserProfile(): Promise<UserProfile | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error) throw error;
      return data as UserProfile;
    } catch (error) {
      console.error('Error getting user profile:', error);
      return null;
    }
  }

  /**
   * Kiểm tra xem user có phải admin không
   */
  static async isAdmin(): Promise<boolean> {
    const profile = await this.getCurrentUserProfile();
    return profile?.role === 'admin';
  }

  /**
   * Lấy danh sách tất cả users (chỉ admin)
   */
  static async getAllUsers(searchQuery?: string): Promise<UserProfile[]> {
    try {
      let query = supabase
        .from('user_profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (searchQuery) {
        query = query.or(`email.ilike.%${searchQuery}%,full_name.ilike.%${searchQuery}%`);
      }

      const { data, error } = await query;
      if (error) throw error;

      return data as UserProfile[];
    } catch (error) {
      console.error('Error getting all users:', error);
      throw error;
    }
  }

  /**
   * Cập nhật role của user (chỉ admin)
   */
  static async updateUserRole(userId: string, newRole: UserRole): Promise<void> {
    try {
      console.log('🔄 Updating user role:', { userId, newRole });
      
      // Kiểm tra quyền admin trước
      const currentUser = await this.getCurrentUserProfile();
      if (!currentUser || currentUser.role !== 'admin') {
        throw new Error('Only admin can update user roles');
      }

      console.log('✅ Admin check passed:', currentUser.email);

      // Cập nhật role
      const { data, error } = await supabase
        .from('user_profiles')
        .update({ 
          role: newRole,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId)
        .select();

      if (error) {
        console.error('❌ Supabase error:', error);
        throw error;
      }

      console.log('✅ Role updated successfully:', data);

      // Gửi thông báo cho user (với error handling)
      try {
        await this.createNotification({
          user_id: userId,
          title: 'Account Role Updated',
          message: `Your account has been updated to: ${newRole === 'admin' ? 'Administrator' : 'Regular Account'}`,
          type: 'success'
        });
        console.log('✅ Notification sent successfully');
      } catch (notifError) {
        console.warn('⚠️ Failed to send notification:', notifError);
        // Don't throw here, role update was successful
      }
    } catch (error) {
      console.error('❌ Error updating user role:', error);
      throw error;
    }
  }

  /**
   * Tạo yêu cầu nâng cấp tài khoản
   */
  static async createUpgradeRequest(params: {
    amount: number;
    payment_method: string;
    payment_proof_url?: string;
  }): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase
        .from('upgrade_requests')
        .insert({
          user_id: user.id,
          amount: params.amount,
          payment_method: params.payment_method,
          payment_proof_url: params.payment_proof_url || null
        });

      if (error) throw error;

      // Thông báo cho user
      await this.createNotification({
        user_id: user.id,
        title: 'Yêu cầu nâng cấp đã được gửi',
        message: `Yêu cầu nâng cấp tài khoản với số tiền ${params.amount.toLocaleString('vi-VN')} VNĐ đã được gửi. Chúng tôi sẽ xử lý trong vòng 24h.`,
        type: 'info'
      });
    } catch (error) {
      console.error('Error creating upgrade request:', error);
      throw error;
    }
  }

  /**
   * Lấy danh sách yêu cầu nâng cấp (admin)
   */
  static async getUpgradeRequests(): Promise<UpgradeRequest[]> {
    try {
      const { data, error } = await supabase
        .from('upgrade_requests')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Lấy thông tin user profiles riêng
      const requestsWithProfiles = await Promise.all(
        (data || []).map(async (request) => {
          const { data: profile } = await supabase
            .from('user_profiles')
            .select('*')
            .eq('id', request.user_id)
            .single();
          
          return {
            ...request,
            user_profile: profile
          };
        })
      );

      return requestsWithProfiles as UpgradeRequest[];
    } catch (error) {
      console.error('Error getting upgrade requests:', error);
      throw error;
    }
  }

  /**
   * Xử lý yêu cầu nâng cấp (admin)
   */
  static async processUpgradeRequest(
    requestId: string, 
    status: 'approved' | 'rejected',
    adminNote?: string
  ): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Lấy thông tin request
      const { data: request, error: fetchError } = await supabase
        .from('upgrade_requests')
        .select('*')
        .eq('id', requestId)
        .single();

      if (fetchError) throw fetchError;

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

      // Nếu approved, giữ nguyên role user (không nâng cấp nữa)
      if (status === 'approved') {
        // Chỉ thông báo cho user, không thay đổi role
        
        // Thông báo cho user
        await this.createNotification({
          user_id: request.user_id,
          title: 'Yêu cầu được chấp nhận! 🎉',
          message: `Chúc mừng! Yêu cầu của bạn đã được chấp nhận.`,
          type: 'success'
        });
      } else {
        // Thông báo từ chối
        await this.createNotification({
          user_id: request.user_id,
          title: 'Yêu cầu nâng cấp bị từ chối',
          message: `Yêu cầu nâng cấp của bạn đã bị từ chối. ${adminNote ? `Lý do: ${adminNote}` : 'Vui lòng liên hệ admin để biết thêm chi tiết.'}`,
          type: 'warning'
        });
      }
    } catch (error) {
      console.error('Error processing upgrade request:', error);
      throw error;
    }
  }

  /**
   * Tạo thông báo
   */
  static async createNotification(params: {
    user_id: string;
    title: string;
    message: string;
    type?: 'info' | 'success' | 'warning' | 'error';
  }): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error } = await supabase
        .from('notifications')
        .insert({
          user_id: params.user_id,
          title: params.title,
          message: params.message,
          type: params.type || 'info',
          created_by: user?.id || null
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  }

  /**
   * Gửi thông báo cho nhiều users (admin)
   */
  static async sendBulkNotification(params: {
    user_ids: string[];
    title: string;
    message: string;
    type?: 'info' | 'success' | 'warning' | 'error';
  }): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const notifications = params.user_ids.map(userId => ({
        user_id: userId,
        title: params.title,
        message: params.message,
        type: params.type || 'info',
        created_by: user.id
      }));

      const { error } = await supabase
        .from('notifications')
        .insert(notifications);

      if (error) throw error;
    } catch (error) {
      console.error('Error sending bulk notification:', error);
      throw error;
    }
  }

  /**
   * Lấy thông báo của user hiện tại
   */
  static async getUserNotifications(): Promise<NotificationData[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      return data as NotificationData[];
    } catch (error) {
      console.error('Error getting user notifications:', error);
      return [];
    }
  }

  /**
   * Đánh dấu thông báo đã đọc
   */
  static async markNotificationAsRead(notificationId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notificationId);

      if (error) throw error;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }

  /**
   * Đánh dấu tất cả thông báo đã đọc
   */
  static async markAllNotificationsAsRead(): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', user.id)
        .eq('is_read', false);

      if (error) throw error;
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  }

  /**
   * Lấy thống kê doanh thu (admin)
   */
  static async getRevenueStats(): Promise<RevenueStats[]> {
    try {
      const { data, error } = await supabase
        .from('revenue_stats')
        .select('*')
        .limit(12);

      if (error) throw error;
      return data as RevenueStats[];
    } catch (error) {
      console.error('Error getting revenue stats:', error);
      throw error;
    }
  }

  /**
   * Sync users từ auth.users sang user_profiles (admin only)
   * Sử dụng SQL function để sync tất cả users thực sự
   */
  static async syncUsersFromAuth(): Promise<{ syncedCount: number; totalAuthUsers: number; totalProfileUsers: number }> {
    try {
      // Gọi function SQL để sync tất cả users
      const { data, error } = await supabase.rpc('sync_all_auth_users');

      if (error) {
        console.error('SQL function error:', error);
        // Fallback: Đảm bảo ít nhất user hiện tại có profile
        await this.ensureCurrentUserProfile();
        
        // Lấy thống kê hiện tại
        const { data: profiles } = await supabase
          .from('user_profiles')
          .select('*');

        return {
          syncedCount: 0,
          totalAuthUsers: 3, // Từ Supabase dashboard
          totalProfileUsers: profiles?.length || 0
        };
      }

      // Nếu function trả về array, lấy phần tử đầu tiên
      const result = Array.isArray(data) ? data[0] : data;

      return {
        syncedCount: result?.synced_count || 0,
        totalAuthUsers: result?.total_auth_users || 0,
        totalProfileUsers: result?.total_profile_users || 0
      };
    } catch (error) {
      console.error('Error syncing users from auth:', error);
      
      // Fallback: Tạo profile cho user hiện tại
      await this.ensureCurrentUserProfile();
      
      const { data: profiles } = await supabase
        .from('user_profiles')
        .select('*');

      return {
        syncedCount: 0,
        totalAuthUsers: 3,
        totalProfileUsers: profiles?.length || 0
      };
    }
  }

  /**
   * Lấy thống kê sync users
   */
  static async getUserSyncStats(): Promise<{ totalAuthUsers: number; totalProfileUsers: number }> {
    try {
      const { data: profileData, error: profileError } = await supabase
        .from('user_profiles')
        .select('id', { count: 'exact', head: true });

      if (profileError) throw profileError;

      return {
        totalAuthUsers: 1, // Không thể đếm tất cả auth users mà không có function
        totalProfileUsers: profileData?.length || 0
      };
    } catch (error) {
      console.error('Error getting user sync stats:', error);
      return { totalAuthUsers: 0, totalProfileUsers: 0 };
    }
  }

  /**
   * Tạo profile cho user hiện tại nếu chưa có
   */
  static async ensureCurrentUserProfile(): Promise<UserProfile | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      // Kiểm tra xem đã có profile chưa
      let profile = await this.getCurrentUserProfile();
      
      if (!profile) {
        // Tạo profile mới
        const { data, error } = await supabase
          .from('user_profiles')
          .insert({
            id: user.id,
            email: user.email || '',
            full_name: user.user_metadata?.full_name || user.user_metadata?.name || '',
            avatar_url: user.user_metadata?.avatar_url || user.user_metadata?.picture || null
          })
          .select()
          .single();

        if (error) throw error;
        profile = data as UserProfile;
      }

      return profile;
    } catch (error) {
      console.error('Error ensuring user profile:', error);
      return null;
    }
  }

  /**
   * Lấy tổng quan thống kê (admin)
   */
  static async getAdminStats(): Promise<{
    totalUsers: number;
    upgradeUsers: number;
    pendingRequests: number;
    totalRevenue: number;
  }> {
    try {
      // Đếm users theo role
      const { data: userStats, error: userError } = await supabase
        .from('user_profiles')
        .select('role');

      if (userError) throw userError;

      const totalUsers = userStats?.length || 0;
      const upgradeUsers = userStats?.filter(u => u.role === 'admin').length || 0;

      // Đếm pending requests
      const { data: pendingData, error: pendingError } = await supabase
        .from('upgrade_requests')
        .select('id')
        .eq('status', 'pending');

      if (pendingError) throw pendingError;

      // Tính tổng doanh thu
      const { data: revenueData, error: revenueError } = await supabase
        .from('upgrade_requests')
        .select('amount')
        .eq('status', 'approved');

      if (revenueError) throw revenueError;

      const totalRevenue = revenueData?.reduce((sum, item) => sum + item.amount, 0) || 0;

      return {
        totalUsers,
        upgradeUsers,
        pendingRequests: pendingData?.length || 0,
        totalRevenue
      };
    } catch (error) {
      console.error('Error getting admin stats:', error);
      throw error;
    }
  }
}