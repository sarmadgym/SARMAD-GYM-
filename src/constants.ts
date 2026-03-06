export const RUNNER_DOCS_CONTEXT = `
A self-hosted runner is a system that you deploy and manage to execute jobs from GitHub Actions on GitHub.

Self-hosted runners:
* Give you more control of hardware, operating system, and software tools than GitHub-hosted runners provide.
* Allow you to use machines and services that your company already maintains and pays to use.
* Are free to use with GitHub Actions, but you are responsible for the cost of maintaining your runner machines.
* Let you create custom hardware configurations that meet your needs with processing power or memory to run larger jobs.
* Receive automatic updates for the self-hosted runner application only.
* Don't need to have a clean instance for every job execution.
* Can be organized into groups to restrict access to specific workflows, organizations, and repositories.
* Can be physical, virtual, in a container, on-premises, or in a cloud.

Hierarchy:
* Repository-level runners: Dedicated to a single repository.
* Organization-level runners: Can process jobs for multiple repositories in an organization.
* Enterprise-level runners: Can be assigned to multiple organizations in an enterprise account.

Security Note: We recommend that you do not use self-hosted runners with public repositories. Forks of your public repository can potentially run dangerous code on your self-hosted runner machine by creating a pull request that executes the code in a workflow.
`;

export const MOCK_RUNNERS: any[] = [
  {
    id: '1',
    name: 'prod-linux-01',
    status: 'online',
    os: 'linux',
    labels: ['self-hosted', 'linux', 'x64', 'gpu'],
    version: '2.304.0',
    lastActive: '2 mins ago'
  },
  {
    id: '2',
    name: 'staging-win-01',
    status: 'busy',
    os: 'windows',
    labels: ['self-hosted', 'windows', 'x64', 'dotnet'],
    version: '2.304.0',
    lastActive: 'Active now'
  },
  {
    id: '3',
    name: 'dev-mac-01',
    status: 'offline',
    os: 'macos',
    labels: ['self-hosted', 'macos', 'arm64', 'ios'],
    version: '2.303.1',
    lastActive: '2 days ago'
  },
  {
    id: '4',
    name: 'prod-linux-02',
    status: 'online',
    os: 'linux',
    labels: ['self-hosted', 'linux', 'x64', 'docker'],
    version: '2.304.0',
    lastActive: '5 mins ago'
  }
];
