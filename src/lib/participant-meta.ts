export interface ParticipantMetaInput {
  name: string;
  id: string;
  roles: string[];
  environment: 'production' | 'sandbox';
  profileDescription?: string | null;
  /** Name-slug page that lists more than one registration. */
  ambiguous: boolean;
  /** Another registration in this environment uses the same display name. */
  nameCollides: boolean;
}

export function participantPageMeta(input: ParticipantMetaInput): {
  title: string;
  description: string;
} {
  const envLabel = input.environment === 'sandbox' ? 'Sandbox' : 'Production';
  const envWord = envLabel.toLowerCase();

  if (input.ambiguous) {
    const title =
      input.environment === 'sandbox'
        ? `${input.name} registrations (Sandbox)`
        : `${input.name} registrations`;
    return {
      title,
      description: `${input.name} has more than one ${envWord} directory registration in UAE Open Finance. Choose a registration to see its published roles and API metadata.`,
    };
  }

  // Lead with the words people search for. The registration ID is on the page
  // itself; it is only needed here to tell two registrations of one name apart.
  const idSuffix = input.nameCollides ? ` (${input.id.slice(0, 8)})` : '';
  const title =
    input.environment === 'sandbox'
      ? `${input.name}${idSuffix}: UAE Open Finance sandbox`
      : `${input.name}${idSuffix} in UAE Open Finance: roles and APIs`;

  const profile = input.profileDescription?.trim().replace(/\s+/g, ' ');
  const summary = `${input.name}${idSuffix} in the UAE Open Finance ${envWord} directory. Roles: ${input.roles.join(', ') || 'not published'}. Published APIs, checked daily.`;

  return { title, description: profile ? `${summary} ${profile}` : summary };
}
