import { inArray, useLiveQuery } from '@tanstack/react-db';
import { Bot, Database, FileText, RefreshCw, Send } from 'lucide-react';
import { useState } from 'react';

import { hasWorkspaceRole, LocalAiProvider, LocalAiSource, localAiProviderSchema } from '@colanode/core';
import { BreadcrumbItem } from '@colanode/ui/components/layouts/containers/breadcrumb-item';
import { Container } from '@colanode/ui/components/layouts/containers/container';
import { TabItem } from '@colanode/ui/components/layouts/tabs/tab-item';
import { Link } from '@colanode/ui/components/ui/link';
import { Button } from '@colanode/ui/components/ui/button';
import { Label } from '@colanode/ui/components/ui/label';
import { useTranslate } from '@colanode/ui/contexts/translate';
import { useWorkspace } from '@colanode/ui/contexts/workspace';
import { useMetadata } from '@colanode/ui/hooks/use-metadata';
import { useMutation } from '@colanode/ui/hooks/use-mutation';

const selectClass = 'h-10 w-full rounded-md border border-input bg-background px-3 text-sm';

export const LocalAiTab = () => {
  const t = useTranslate();
  return <TabItem id="local-ai" name={t('Local AI')} />;
};

export const LocalAiContainer = () => {
  const t = useTranslate();
  const workspace = useWorkspace();
  const allowed = hasWorkspaceRole(workspace.role, 'admin');
  const [savedProvider, setProvider] = useMetadata<LocalAiProvider>(workspace.userId, 'ai.local.provider');
  const provider = savedProvider === 'lmstudio' ? 'lmstudio' : 'ollama';
  const [savedModel, setModel] = useMetadata<string>(workspace.userId, 'ai.local.model.' + provider);
  const model = savedModel ?? '';
  const [sourceIds, setSourceIds] = useState<string[]>([]);
  const [sources, setSources] = useState<LocalAiSource[]>([]);
  const [sourceSearch, setSourceSearch] = useState('');
  const sourceQuery = useLiveQuery(
    (q) => q.from({ nodes: workspace.collections.nodes })
      .where(({ nodes }) => inArray(nodes.type, ['page', 'database']))
      .orderBy(({ nodes }) => nodes.id, 'asc'),
    [workspace.userId]
  );
  const available = (sourceQuery.data ?? []).flatMap((node) =>
    node.type === 'page' || node.type === 'database' ? [node] : []);
  const visible = available.filter((node) => node.name.toLocaleLowerCase().includes(sourceSearch.toLocaleLowerCase()));
  const selectedIds = sourceIds.filter((id) => available.some((node) => node.id === id));
  const [models, setModels] = useState<string[]>([]);
  const [prompt, setPrompt] = useState('');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [connected, setConnected] = useState(false);
  const { mutate, isPending } = useMutation();

  const discover = () => {
    setError('');
    setConnected(false);
    setModels([]);
    mutate({
      input: { type: 'local.ai.request', userId: workspace.userId, request: { action: 'models', provider } },
      onSuccess: (result) => {
        if (result.action !== 'models') return;
        setModels(result.models);
        setConnected(true);
        if (!result.models.includes(model)) setModel(result.models[0]);
      },
      onError: (failure) => setError(t(failure.message)),
    });
  };

  const ask = () => {
    if (!allowed || !connected || !models.includes(model) || !prompt.trim()) return;
    setError('');
    setAnswer('');
    setSources([]);
    mutate({
      input: {
        type: 'local.ai.request',
        userId: workspace.userId,
        request: { action: 'chat', provider, model, prompt, sourceIds: selectedIds },
      },
      onSuccess: (result) => {
        if (result.action === 'chat') {
          setAnswer(result.text || t('The model returned an empty response.'));
          setSources(result.sources ?? []);
        }
      },
      onError: (failure) => setError(t(failure.message)),
    });
  };

  return (
    <Container type="full" breadcrumb={<BreadcrumbItem id="local-ai" name={t('Local AI')} />}>
      <div className="max-w-3xl space-y-6 pb-8">
        <div className="space-y-2">
          <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <Bot className="size-6" /> {t('Local AI')}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t('Use a model running on your own server. Only your prompt and explicitly selected sources are sent to the provider.')}
          </p>
        </div>
        {!allowed ? (
          <p className="text-sm text-muted-foreground">{t('Only workspace administrators can use local AI in this release.')}</p>
        ) : (
          <>
            <section className="space-y-4 rounded-lg border p-4">
              <div className="space-y-2">
                <Label htmlFor="local-ai-provider">{t('AI provider')}</Label>
                <select id="local-ai-provider" className={selectClass} value={provider} disabled={isPending}
                  onChange={(event) => {
                    const value = localAiProviderSchema.safeParse(event.currentTarget.value);
                    if (!value.success) return;
                    setProvider(value.data);
                    setModels([]);
                    setConnected(false);
                    setAnswer('');
                    setSources([]);
                    setError('');
                  }}>
                  <option value="ollama">Ollama</option>
                  <option value="lmstudio">LM Studio</option>
                </select>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Button type="button" variant="outline" disabled={isPending} onClick={discover}>
                  <RefreshCw className="size-4" /> {t('Connect and load models')}
                </Button>
                {connected && <span role="status" className="text-sm text-muted-foreground">{t('Connected')}</span>}
              </div>
              {connected && models.length === 0 && <p className="text-sm text-muted-foreground">{t('No models available. Install or load a model in the provider first.')}</p>}
              <div className="space-y-2">
                <Label htmlFor="local-ai-model">{t('Model')}</Label>
                <select id="local-ai-model" className={selectClass} value={model} disabled={isPending || models.length === 0}
                  onChange={(event) => setModel(event.currentTarget.value)}>
                  <option value="">{t('Select a model')}</option>
                  {models.map((name) => <option key={name} value={name}>{name}</option>)}
                </select>
                {model && !connected && <p className="text-xs text-muted-foreground">{t('Saved model')}: {model}</p>}
              </div>
              <p className="text-xs text-muted-foreground">{t('Provider addresses and access tokens are controlled by the server administrator. No cloud fallback is used.')}</p>
            </section>
            <section className="space-y-3 rounded-lg border p-4">
              <h3 className="font-medium">{t('Workspace sources')}</h3>
              <p className="text-xs text-muted-foreground">
                {t('Select up to five pages or databases. Only synchronized content is used; databases are limited to a sample of 25 records.')}
              </p>
              <Label htmlFor="local-ai-source-search">{t('Search sources')}</Label>
              <input id="local-ai-source-search" className={selectClass} value={sourceSearch}
                placeholder={t('Search pages and databases...')}
                onChange={(event) => setSourceSearch(event.currentTarget.value)} />
              <p className="text-xs text-muted-foreground">{t('Selected sources')}: {selectedIds.length}/5</p>
              <div className="max-h-56 overflow-auto space-y-1">
                {visible.slice(0, 100).map((node) => {
                  const checked = selectedIds.includes(node.id);
                  const Icon = node.type === 'page' ? FileText : Database;
                  return (
                    <label key={node.id} className="flex items-center gap-2 rounded-md p-2 hover:bg-accent text-sm">
                      <input type="checkbox" checked={checked}
                        disabled={isPending || (!checked && selectedIds.length >= 5)}
                        onChange={(event) => {
                          setSourceIds(event.currentTarget.checked
                            ? [...selectedIds, node.id]
                            : selectedIds.filter((id) => id !== node.id));
                        }} />
                      <Icon className="size-4 shrink-0" />
                      <span className="truncate">{node.name || t('Unnamed')}</span>
                      <span className="ml-auto text-xs text-muted-foreground">{t(node.type === 'page' ? 'Page' : 'Database')}</span>
                    </label>
                  );
                })}
                {!visible.length && <p className="text-sm text-muted-foreground">{t('No matching sources.')}</p>}
              </div>
              {selectedIds.length > 0 && <div className="flex flex-wrap gap-2">
                {available.filter((node) => selectedIds.includes(node.id)).map((node) => (
                  <Button type="button" variant="outline" size="sm" key={node.id} disabled={isPending}
                    onClick={() => setSourceIds(selectedIds.filter((id) => id !== node.id))}>
                    {node.name || t('Unnamed')} ×
                  </Button>
                ))}
              </div>}
            </section>
            <form className="space-y-3 rounded-lg border p-4" onSubmit={(event) => { event.preventDefault(); ask(); }}>
              <Label htmlFor="local-ai-prompt">{t('Test your model')}</Label>
              <textarea id="local-ai-prompt" className="min-h-28 w-full rounded-md border border-input bg-background p-3 text-sm"
                value={prompt} maxLength={16000} disabled={isPending}
                placeholder={t('Write a prompt...')} onChange={(event) => setPrompt(event.currentTarget.value)} />
              <Button type="submit" disabled={isPending || !connected || !models.includes(model) || !prompt.trim()}>
                <Send className="size-4" /> {t('Send')}
              </Button>
              {isPending && <p role="status" className="text-sm text-muted-foreground">{t('Waiting for local AI...')}</p>}
              {answer && <div className="space-y-2">
                <h3 className="font-medium">{t('Response')}</h3>
                <div className="whitespace-pre-wrap break-words rounded-md bg-muted p-3 text-sm">{answer}</div>
                {sources.length > 0 && <div className="space-y-1">
                  <h4 className="font-medium text-sm">{t('Sources provided to the model')}</h4>
                  {sources.map((source, index) => (
                    <div key={source.id} className="flex flex-wrap items-center gap-2 text-xs">
                      <Link from="/workspace/$userId" to="$nodeId" params={{ nodeId: source.id }} className="underline">[{index + 1}] {source.name}</Link>
                      {source.records !== undefined && <span>{t('Sample records')}: {source.records}</span>}
                      {source.truncated && <span className="text-muted-foreground">{t('Partial content')}</span>}
                    </div>
                  ))}
                </div>}
              </div>}
            </form>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          </>
        )}
      </div>
    </Container>
  );
};
