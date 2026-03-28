import api from '../../api/axios';
import { extractApiError } from '../utils';

class SystemService {
  async getSystemHealth() {
    try {
      const response = await api.get('/superadmin/system/health');
      return {
        success: true as const,
        data: response.data.data
      };
    } catch (error) {
      console.error('Get system health failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to fetch system health'),
        data: null
      };
    }
  }

  async getJobsStatus() {
    try {
      const response = await api.get('/superadmin/system/jobs');
      return {
        success: true as const,
        data: response.data.data
      };
    } catch (error) {
      console.error('Get jobs status failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to fetch jobs status')
      };
    }
  }

  async getDatabaseStats() {
    try {
      const response = await api.get('/superadmin/system/database');
      return {
        success: true as const,
        data: response.data.data
      };
    } catch (error) {
      console.error('Get database stats failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to fetch database statistics')
      };
    }
  }

  async getQueueHealth() {
    try {
      const response = await api.get('/superadmin/system/queues');
      return {
        success: true as const,
        data: response.data.data
      };
    } catch (error) {
      console.error('Get queue health failed:', error);
      return {
        success: false as const,
        error: extractApiError(error, 'Failed to fetch queue health')
      };
    }
  }

  async getSystemOverview() {
    try {
      const [health, jobs, database] = await Promise.allSettled([
        this.getSystemHealth(),
        this.getJobsStatus(),
        this.getDatabaseStats()
      ]);

      return {
        success: true as const,
        health: health.status === 'fulfilled' ? health.value.data : null,
        jobs: jobs.status === 'fulfilled' ? jobs.value.data : null,
        database: database.status === 'fulfilled' ? database.value.data : null,
        errors: [
          health.status === 'rejected' ? 'Health check failed' : null,
          jobs.status === 'rejected' ? 'Jobs status failed' : null,
          database.status === 'rejected' ? 'Database stats failed' : null
        ].filter(Boolean)
      };
    } catch (error) {
      console.error('Get system overview failed:', error);
      return {
        success: false as const,
        error: 'Failed to fetch system overview'
      };
    }
  }
}

export default new SystemService();