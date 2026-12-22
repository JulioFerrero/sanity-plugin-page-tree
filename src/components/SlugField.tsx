import { Stack, Text } from '@sanity/ui';
import { Reference, SlugInputProps, SlugValue, useFormValue } from 'sanity';
import { useEditState } from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy';

import { usePageTreeItem } from '../hooks/usePageTreeItem';
import { PageTreeConfig } from '../types';
import { getSanityDocumentId } from '../utils/sanity';

export type SlugFieldProps = {
  config: PageTreeConfig;
} & SlugInputProps;

export const SlugField = (props: SlugFieldProps) => {
  const id = useFormValue(['_id']);
  const type = useFormValue(['_type']);
  // TODO ideally this would be more type safe.
  const parentRef = useFormValue(['parent']) as Reference | undefined;
  const { config, value, renderDefault } = props;
  return (
    <Stack gap={3}>
      {renderDefault(props)}
      {typeof id == 'string' && typeof type == 'string' && !!parentRef?._ref && (
        <UrlExplanation id={id} type={type} parentId={parentRef?._ref} config={config} value={value} />
      )}
    </Stack>
  );
};

type UrlExplanationProps = {
  id: string;
  type: string;
  parentId: string;
  value: SlugValue | undefined;
  config: PageTreeConfig;
};

const UrlExplanation = ({ id, type, parentId, value, config }: UrlExplanationProps) => {
  const state = useEditState(getSanityDocumentId(id), type ?? '');
  const isPublished = !!state.published;

  // we use published perspective so we don't get a draft version of the slug that has been changed of a parent page.
  const { page, isLoading } = usePageTreeItem(parentId, config, 'published');

  if (isLoading) return null;

  const path = page?.path == '/' ? `${page?.path}${value?.current ?? ''}` : `${page?.path}/${value?.current ?? ''}`;

  if (!config.baseUrl) {
    return (
      <Text muted size={1}>
        URL de la página: {path}
      </Text>
    );
  }

  const url = `${config.baseUrl}${path}`;

  if (!isPublished) {
    return (
      <Text muted size={1}>
        URL de la página cuando se publique: {url}
      </Text>
    );
  }

  return (
    <Text muted size={1}>
      Enlace a la página:
      <a href={url} target="blank">
        {url}
      </a>
    </Text>
  );
};
