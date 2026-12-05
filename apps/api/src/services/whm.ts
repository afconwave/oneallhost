/**
 * Reseller hosting & cPanel provisioning via WHM JSON API.
 */
export interface CreateHostingAccountInput {
  domain: string;
  username: string;
  password: string;
  contactEmail: string;
  package: string;
}

export class WhmResellerClient {
  private baseUrl = (process.env.WHM_BASE_URL || '').replace(/\/+$/, '');
  private user = process.env.WHM_USER || '';
  private token = process.env.WHM_API_TOKEN || '';

  configured() {
    return Boolean(this.baseUrl && this.user && this.token);
  }

  private async requestJson(pathWithQuery: string) {
    const res = await fetch(`${this.baseUrl}${pathWithQuery}`, {
      headers: { Authorization: `whm ${this.user}:${this.token}` },
      signal: AbortSignal.timeout(20000),
    });
    const json: any = await res.json().catch(() => ({}));
    return { res, json };
  }

  async createAccount(input: CreateHostingAccountInput) {
    if (!this.configured()) {
      return {
        success: false,
        queued: true,
        message: 'WHM is not configured. Set WHM_BASE_URL, WHM_USER, WHM_API_TOKEN. Account recorded as pending provision.',
      };
    }
    const params = new URLSearchParams({
      'api.version': '1',
      domain: input.domain,
      username: input.username,
      password: input.password,
      contactemail: input.contactEmail,
      plan: input.package,
    });
    const { res, json } = await this.requestJson(`/json-api/createacct?${params.toString()}`);
    const ok = res.ok && (json?.metadata?.result === 1 || json?.result === 1);
    return {
      success: Boolean(ok),
      raw: json,
      message: ok ? 'cPanel account created' : json?.metadata?.reason || 'WHM createacct failed',
    };
  }

  async getAccountSummary(username: string) {
    if (!this.configured()) {
      return { success: false, message: 'WHM is not configured' };
    }
    const params = new URLSearchParams({ 'api.version': '1', user: username });
    const { res, json } = await this.requestJson(`/json-api/accountsummary?${params.toString()}`);
    const ok = res.ok && json?.metadata?.result === 1;
    return {
      success: Boolean(ok),
      summary: json?.data?.acct?.[0] || null,
      message: ok ? 'Loaded WHM account summary' : json?.metadata?.reason || 'Failed to read account summary',
    };
  }

  async createUserSession(username: string, service: 'cpaneld' | 'webmaild' = 'cpaneld') {
    if (!this.configured()) {
      return { success: false, message: 'WHM is not configured for SSO login' };
    }
    const params = new URLSearchParams({
      'api.version': '1',
      user: username,
      service,
    });
    const { res, json } = await this.requestJson(`/json-api/create_user_session?${params.toString()}`);
    const url = json?.data?.url;
    const ok = res.ok && json?.metadata?.result === 1 && Boolean(url);
    return {
      success: Boolean(ok),
      url: url || null,
      message: ok ? 'SSO session ready' : json?.metadata?.reason || 'Failed to start cPanel session',
    };
  }

  async createEmailAccount(
    username: string,
    domain: string,
    localPart: string,
    password: string,
    quotaMb = 1024
  ) {
    if (!this.configured()) {
      return { success: false, message: 'WHM is not configured to provision mailboxes' };
    }
    const params = new URLSearchParams({
      'api.version': '1',
      cpanel_jsonapi_user: username,
      cpanel_jsonapi_apiversion: '2',
      cpanel_jsonapi_module: 'Email',
      cpanel_jsonapi_func: 'addpop',
      domain,
      email: localPart,
      password,
      quota: String(quotaMb),
    });
    const { res, json } = await this.requestJson(`/json-api/cpanel?${params.toString()}`);
    const resultObj = json?.cpanelresult?.data?.[0];
    const ok = res.ok && (!json?.cpanelresult?.error) && (resultObj?.result === 1 || !resultObj?.reason);
    return {
      success: Boolean(ok),
      email: `${localPart}@${domain}`,
      message: ok
        ? `Created mailbox ${localPart}@${domain}`
        : json?.cpanelresult?.error || resultObj?.reason || 'Failed to create cPanel mailbox',
    };
  }
}

export const whmClient = new WhmResellerClient();
