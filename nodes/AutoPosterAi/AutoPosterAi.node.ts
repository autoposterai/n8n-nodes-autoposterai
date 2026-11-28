import {
	NodeConnectionTypes,
	type ILoadOptionsFunctions,
	type INodePropertyOptions,
	type INodeType,
	type INodeTypeDescription,
} from 'n8n-workflow';

const BASE_URL = 'https://agent.autoposter.ai';

const show = (resource: string, operation: string[]) => ({
	show: { resource: [resource], operation },
});

export class AutoPosterAi implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Auto Poster AI',
		name: 'autoPosterAi',
		icon: { light: 'file:../../icons/autoposterai.svg', dark: 'file:../../icons/autoposterai.dark.svg' },
		group: ['output'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Schedule and publish social media posts with Auto Poster AI',
		defaults: { name: 'Auto Poster AI' },
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'autoPosterAiApi', required: true }],
		requestDefaults: {
			baseURL: BASE_URL,
			headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Account', value: 'account' },
					{ name: 'Post', value: 'post' },
				],
				default: 'post',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['account'] } },
				options: [
					{
						name: 'Get Many',
						value: 'getAll',
						action: 'Get many accounts',
						description: 'List connected social accounts',
						routing: {
							request: { method: 'GET', url: '/v1/accounts' },
							output: { postReceive: [{ type: 'rootProperty', properties: { property: 'accounts' } }] },
						},
					},
				],
				default: 'getAll',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['post'] } },
				options: [
					{
						name: 'Create',
						value: 'create',
						action: 'Create a post',
						description: 'Create a draft, schedule a post, or publish now',
						routing: { request: { method: 'POST', url: '/v1/posts' } },
					},
					{
						name: 'Delete',
						value: 'delete',
						action: 'Delete a post',
						routing: { request: { method: 'DELETE', url: '=/v1/posts/{{$parameter.postId}}' } },
					},
					{
						name: 'Get',
						value: 'get',
						action: 'Get a post',
						description: 'Get the status and live link of a post',
						routing: { request: { method: 'GET', url: '=/v1/posts/{{$parameter.postId}}' } },
					},
					{
						name: 'Get Many',
						value: 'getAll',
						action: 'Get many posts',
						routing: {
							request: { method: 'GET', url: '/v1/posts' },
							output: { postReceive: [{ type: 'rootProperty', properties: { property: 'posts' } }] },
						},
					},
					{
						name: 'Publish Draft',
						value: 'publish',
						action: 'Publish a draft post',
						routing: {
							request: { method: 'POST', url: '=/v1/posts/{{$parameter.postId}}/publish' },
						},
					},
				],
				default: 'create',
			},

			// post: create
			{
				displayName: 'Account Names or IDs',
				name: 'accountIds',
				type: 'multiOptions',
				typeOptions: { loadOptionsMethod: 'getAccounts' },
				default: [],
				required: true,
				displayOptions: show('post', ['create']),
				description:
					'Social accounts to post to. Choose from the list, or specify IDs using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
				routing: { send: { type: 'body', property: 'accountIds' } },
			},
			{
				displayName: 'Caption',
				name: 'content',
				type: 'string',
				typeOptions: { rows: 4 },
				default: '',
				required: true,
				displayOptions: show('post', ['create']),
				routing: { send: { type: 'body', property: 'content' } },
			},
			{
				displayName: 'Publish Mode',
				name: 'publishMode',
				type: 'options',
				options: [
					{ name: 'Save as Draft', value: 'draft' },
					{ name: 'Schedule', value: 'schedule' },
					{ name: 'Publish Now', value: 'immediate' },
				],
				default: 'draft',
				displayOptions: show('post', ['create']),
				routing: { send: { type: 'body', property: 'publishMode' } },
			},
			{
				displayName: 'Scheduled Time',
				name: 'scheduledAt',
				type: 'dateTime',
				default: '',
				required: true,
				displayOptions: { show: { resource: ['post'], operation: ['create'], publishMode: ['schedule'] } },
				routing: { send: { type: 'body', property: 'scheduledAt' } },
			},
			{
				displayName: 'Media URLs',
				name: 'mediaUrls',
				type: 'string',
				typeOptions: { multipleValues: true },
				default: [],
				placeholder: 'https://example.com/image.jpg',
				displayOptions: show('post', ['create']),
				description: 'Public image or video URLs to attach',
				routing: { send: { type: 'body', property: 'mediaUrls' } },
			},

			// post: get, delete, publish
			{
				displayName: 'Post ID',
				name: 'postId',
				type: 'string',
				default: '',
				required: true,
				displayOptions: show('post', ['get', 'delete', 'publish']),
			},

			// post: getAll
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				options: [
					{ name: 'Any', value: '' },
					{ name: 'Draft', value: 'draft' },
					{ name: 'Failed', value: 'failed' },
					{ name: 'Pending Approval', value: 'pending_approval' },
					{ name: 'Posted', value: 'posted' },
					{ name: 'Scheduled', value: 'scheduled' },
				],
				default: '',
				displayOptions: show('post', ['getAll']),
				routing: { send: { type: 'query', property: 'status', value: '={{$value || undefined}}' } },
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				typeOptions: { minValue: 1, maxValue: 100 },
				default: 50,
				displayOptions: show('post', ['getAll']),
				description: 'Max number of results to return',
				routing: { send: { type: 'query', property: 'limit' } },
			},
		],
	};

	methods = {
		loadOptions: {
			async getAccounts(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				const res = await this.helpers.httpRequestWithAuthentication.call(this, 'autoPosterAiApi', {
					method: 'GET',
					url: `${BASE_URL}/v1/accounts`,
					json: true,
				});
				return (res.accounts as Array<{ id: string; provider: string; name: string }>).map((a) => ({
					name: `${a.provider}: ${a.name}`,
					value: a.id,
				}));
			},
		},
	};
}
