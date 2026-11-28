import {
	NodeConnectionTypes,
	type IHookFunctions,
	type INodeType,
	type INodeTypeDescription,
	type IWebhookFunctions,
	type IWebhookResponseData,
} from 'n8n-workflow';

const BASE_URL = 'https://agent.autoposter.ai';

export class AutoPosterAiTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Auto Poster AI Trigger',
		name: 'autoPosterAiTrigger',
		icon: { light: 'file:../../icons/autoposterai.svg', dark: 'file:../../icons/autoposterai.dark.svg' },
		group: ['trigger'],
		version: 1,
		subtitle: '={{$parameter["events"].join(", ")}}',
		description: 'Starts the workflow when a post is published or fails',
		defaults: { name: 'Auto Poster AI Trigger' },
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'autoPosterAiApi', required: true }],
		webhooks: [{ name: 'default', httpMethod: 'POST', responseMode: 'onReceived', path: 'webhook' }],
		properties: [
			{
				displayName: 'Events',
				name: 'events',
				type: 'multiOptions',
				options: [
					{ name: 'Post Failed', value: 'post.failed' },
					{ name: 'Post Published', value: 'post.published' },
				],
				default: ['post.published'],
				required: true,
			},
		],
	};

	webhookMethods = {
		default: {
			async checkExists(this: IHookFunctions): Promise<boolean> {
				const id = this.getWorkflowStaticData('node').webhookId;
				if (!id) return false;
				const res = await this.helpers.httpRequestWithAuthentication.call(this, 'autoPosterAiApi', {
					method: 'GET',
					url: `${BASE_URL}/v1/webhooks`,
					json: true,
				});
				return (res.webhooks as Array<{ id: string }>).some((w) => w.id === id);
			},
			async create(this: IHookFunctions): Promise<boolean> {
				const res = await this.helpers.httpRequestWithAuthentication.call(this, 'autoPosterAiApi', {
					method: 'POST',
					url: `${BASE_URL}/v1/webhooks`,
					body: {
						url: this.getNodeWebhookUrl('default'),
						events: this.getNodeParameter('events') as string[],
					},
					json: true,
				});
				this.getWorkflowStaticData('node').webhookId = res.id;
				return true;
			},
			async delete(this: IHookFunctions): Promise<boolean> {
				const data = this.getWorkflowStaticData('node');
				if (data.webhookId) {
					await this.helpers.httpRequestWithAuthentication.call(this, 'autoPosterAiApi', {
						method: 'DELETE',
						url: `${BASE_URL}/v1/webhooks/${data.webhookId}`,
						json: true,
					});
					delete data.webhookId;
				}
				return true;
			},
		},
	};

	async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
		const body = this.getBodyData() as { event?: string; post?: object };
		return {
			workflowData: [this.helpers.returnJsonArray({ event: body.event, ...body.post })],
		};
	}
}
