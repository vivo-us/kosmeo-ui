import { useState } from "react";
import {
  Button,
  Form,
  FormActions,
  Input,
  LanguageSelect,
  Page,
  SectionHeader,
  SettingsGroup,
  Switch,
  TimeInput,
} from "@kosmeo-ui/react";

export const SettingsGroups = () => {
  const [name, setName] = useState("Northwind Labs");
  const [email, setEmail] = useState("ops@northwind.example");
  const [language, setLanguage] = useState<string | null>("en");
  const [digest, setDigest] = useState(true);
  const [digestTime, setDigestTime] = useState<string | null>("08:30");

  return (
    <Page gap="md" maxWidth="default">
      <SectionHeader title="Settings" subtitle="Workspace preferences" />
      <Form onSubmit={() => {}}>
        <SettingsGroup
          title="Workspace"
          description="The name and contact customers see on invoices and emails."
        >
          <Input
            label="Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            label="Contact email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </SettingsGroup>
        <SettingsGroup
          title="Language"
          description="Used for menus and dates. Each person can pick their own in their profile."
        >
          <LanguageSelect
            label="Interface language"
            value={language}
            onChange={setLanguage}
          />
        </SettingsGroup>
        <SettingsGroup
          title="Notifications"
          description="A summary of the day's orders, sent to everyone in the workspace."
        >
          <Switch
            label="Daily digest"
            checked={digest}
            onChange={(e) => setDigest(e.target.checked)}
          />
          {digest && (
            <TimeInput
              label="Send at"
              value={digestTime}
              onChange={setDigestTime}
            />
          )}
        </SettingsGroup>
        <FormActions>
          <Button variant="secondary">Cancel</Button>
          <Button type="submit">Save changes</Button>
        </FormActions>
      </Form>
    </Page>
  );
};
