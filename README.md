# n8n-nodes-autoposterai

n8n community node for [Auto Poster AI](https://autoposter.ai), a social media scheduling and publishing platform.

## Installation

Follow the [community nodes installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) and install `n8n-nodes-autoposterai`.

## Credentials

1. In Auto Poster AI open **AI Agents → API Keys** and create a key.
2. In n8n create an **Auto Poster AI API** credential and paste the key.

API access requires a plan that includes the API.

## Nodes

### Auto Poster AI

| Resource | Operation | What it does |
| --- | --- | --- |
| Post | Create | Save a draft, schedule a post, or publish now to one or more accounts. Media is attached by public URL. |
| Post | Get | Status and live link of a post. |
| Post | Get Many | List posts, optionally filtered by status. |
| Post | Publish Draft | Publish an existing draft. |
| Post | Delete | Delete a post. |
| Account | Get Many | List connected social accounts. |

### Auto Poster AI Trigger

Starts a workflow when a post is **published** or **fails**. The node registers a webhook in Auto Poster AI when the workflow is activated and removes it on deactivation.

Each item contains `event`, `id`, `accountId`, `text`, `state`, `scheduledAt`, `postedAt`, `postLink`, `errorMessage`.

## Resources

- [Auto Poster AI API reference](https://agent.autoposter.ai/docs)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)

## License

[MIT](LICENSE.md)
