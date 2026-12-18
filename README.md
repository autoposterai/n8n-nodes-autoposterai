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
| Comment | Get Many / Reply / Moderate | Read recent comments, reply publicly, hide, delete or mark read. |
| Direct Message | Get Many / Get Conversation / Send | Read DM conversations and reply. |
| Approval | Get Many / Approve / Decline | Handle posts waiting for approval. |
| Autoposting Flow | Get Many / Create / Set Status / Delete | Daily AI posts, media-folder posts or mirroring another account. |
| AI Media | Generate Image / Make Shorts / Get Job | Start AI jobs (uses credits), then poll for the result. |
| Insight | Get | Follower, reach and engagement totals plus top posts. |
| Competitor | Get Many / Add / Compare | Track Instagram, Facebook and X competitors. |
| Contact | Search | Find people who commented or messaged you. |

Replying to comments and sending DMs need a key with **Allow direct publishing** turned on.

### Auto Poster AI Trigger

Starts a workflow when a post is **published** or **fails**. The node registers a webhook in Auto Poster AI when the workflow is activated and removes it on deactivation.

Each item contains `event`, `id`, `accountId`, `text`, `state`, `scheduledAt`, `postedAt`, `postLink`, `errorMessage`.

## Usage example: schedule a post

Add an **Auto Poster AI** node and set:

| Parameter | Value |
| --- | --- |
| Resource | Post |
| Operation | Create |
| Account Names or IDs | `telegram: Auto Poster AI` (pick one or more from the list) |
| Caption | `Our winter collection is live. Take a look!` |
| Publish Mode | Schedule |
| Scheduled Time | `2026-12-05 09:00` |
| Media URLs | `https://example.com/winter.jpg` (optional) |

Run the node. It returns one item:

```json
{
  "success": true,
  "postIds": ["78a1b4cd-2c29-4555-a9ad-8ab9edb84705"],
  "status": "scheduled",
  "scheduledAt": "2026-12-05T14:00:00.000Z",
  "timezone": "America/New_York",
  "message": "Post successfully scheduled for 2026-12-05T14:00:00.000Z (America/New_York)!",
  "preview": {
    "accounts": ["telegram (@autopostergroup)"],
    "text": "Our winter collection is live. Take a look!",
    "mediaCount": 1
  }
}
```

`scheduledAt` is returned in UTC. `postIds` holds one ID per selected account; pass an ID to **Post → Get** to read its status and live link, or to **Post → Delete** to remove it.

To react when the post goes out, start a second workflow with the **Auto Poster AI Trigger** node set to **Post Published** and send `{{ $json.postLink }}` to Slack, email or a sheet.

To use the node from an AI agent, attach it to an **AI Agent** node as a tool, for example with Resource **Account** and Operation **Get Many**, and ask "list my connected social accounts".

## Resources

- [Auto Poster AI API reference](https://agent.autoposter.ai/docs)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)

## License

[MIT](LICENSE.md)
