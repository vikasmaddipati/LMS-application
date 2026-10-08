import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CrmService, LeadStage } from './crm.service';
import { MarketingService } from './marketing.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('CRM, Marketing Automation & White-Label')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('crm')
export class CrmController {
  constructor(
    private readonly crmService: CrmService,
    private readonly marketingService: MarketingService,
  ) {}

  @Get('leads')
  @ApiOperation({
    summary: 'Get CRM Kanban leads grouped by stage with AI lead scores',
  })
  async getLeads(@Request() req: any) {
    return this.crmService.getLeadsByTenant(req.user.tenantId);
  }

  @Post('leads')
  @ApiOperation({ summary: 'Create new CRM lead' })
  async createLead(@Request() req: any, @Body() body: any) {
    return this.crmService.createLead(req.user.tenantId, body);
  }

  @Post('leads/:id/stage')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update lead stage on Kanban board' })
  async updateStage(
    @Request() req: any,
    @Param('id') id: string,
    @Body('stage') stage: LeadStage,
  ) {
    return this.crmService.updateLeadStage(id, req.user.tenantId, stage);
  }

  @Post('leads/:id/score')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Calculate smart AI lead score based on engagement activity',
  })
  async calculateScore(
    @Param('id') id: string,
    @Body('activityType') activityType: string,
  ) {
    return this.crmService.calculateLeadScore(
      id,
      activityType || 'WEBINAR_ATTENDED',
    );
  }

  @Post('leads/:id/abandoned-recovery')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Trigger automated abandoned checkout payment recovery sequence',
  })
  async triggerAbandonedRecovery(@Request() req: any, @Param('id') id: string) {
    return this.crmService.triggerAbandonedPaymentRecovery(
      req.user.tenantId,
      id,
    );
  }

  @Get('campaigns')
  @ApiOperation({ summary: 'Get multi-channel marketing campaigns' })
  async getCampaigns(@Request() req: any) {
    return this.crmService.getCampaigns(req.user.tenantId);
  }

  @Post('campaigns')
  @ApiOperation({
    summary: 'Create & dispatch multi-channel marketing campaign',
  })
  async createCampaign(@Request() req: any, @Body() body: any) {
    return this.crmService.createCampaign(req.user.tenantId, body);
  }

  @Post('campaigns/retention')
  @ApiOperation({
    summary: 'Trigger retention campaign with external provider verification',
  })
  async triggerRetentionCampaign(@Request() req: any, @Body() body: any) {
    return this.crmService.triggerRetentionCampaign(req.user.tenantId, body);
  }

  // PARTNER CRM ENDPOINTS
  @Get('partner/leads')
  @ApiOperation({ summary: 'Get CRM Kanban leads for specific partner' })
  async getPartnerLeads(@Request() req: any) {
    return this.crmService.getPartnerLeads(req.user.tenantId, req.user.sub);
  }

  @Get('partner/commissions')
  @ApiOperation({ summary: 'Get partner commission history' })
  async getPartnerCommissions(@Request() req: any) {
    return this.crmService.getPartnerCommissions(
      req.user.tenantId,
      req.user.sub,
    );
  }

  @Get('partner/invoices')
  @ApiOperation({ summary: 'Get partner invoices' })
  async getPartnerInvoices(@Request() req: any) {
    return this.crmService.getPartnerInvoices(req.user.tenantId, req.user.sub);
  }

  @Get('partner/dashboard-stats')
  @ApiOperation({ summary: 'Get partner dashboard statistics' })
  async getPartnerDashboardStats(@Request() req: any) {
    return this.crmService.getPartnerDashboardStats(
      req.user.tenantId,
      req.user.sub,
    );
  }
}
