import '../entities/page_layout_config.dart';

abstract class AdminRepository {
  Future<PageLayoutConfig> getTenantPageConfig(String tenantId);
  Future<void> saveTenantPageConfig(PageLayoutConfig config);
  Future<Map<String, dynamic>> getDashboardMetrics(String tenantId);
}
