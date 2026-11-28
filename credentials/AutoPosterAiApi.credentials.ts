import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class AutoPosterAiApi implements ICredentialType {
	name = 'autoPosterAiApi';

	displayName = 'Auto Poster AI API';

	icon: Icon = { light: 'file:../icons/autoposterai.svg', dark: 'file:../icons/autoposterai.dark.svg' };

	documentationUrl = 'https://agent.autoposter.ai/docs';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'Create a key in Auto Poster AI under AI Agents → API Keys',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://agent.autoposter.ai',
			url: '/v1/accounts',
			method: 'GET',
		},
	};
}
