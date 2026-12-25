import { useRef, useState } from 'react';
import { Button, Input, Select, Space } from 'antd';
import { UnorderedListOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';

// Approved names are strings, so the manual-entry action cannot collide with one.
const MANUAL = -1;
const matches = (name, text) => name.toLowerCase() === text.toLowerCase();

export default function RequiredSkillPicker({ options, value, onChange, ...field }) {
  const { t } = useTranslation();
  const [manual, setManual] = useState(false);
  const [search, setSearch] = useState('');
  const typed = useRef('');
  const query = search.trim();
  const existing = value && options.find(option => matches(option.value, value));

  const approvedName = name => options.find(option => matches(option.value, name))?.value ?? name;

  // Preserve custom requirements when editing a previously saved task.
  if (manual || (value && !existing)) {
    const back = t('tasks.form.chooseApprovedSkill');
    const normalize = event => {
      const normalized = approvedName(event.target.value.trim());
      if (normalized !== value) onChange(normalized);
    };
    return (
      <Space.Compact block>
        <Input
          {...field}
          autoComplete="off"
          autoFocus={manual}
          placeholder={t('tasks.form.skillNameRequired')}
          value={value ?? ''}
          onChange={event => {
            setManual(true);
            onChange(event.target.value);
          }}
          onBlur={normalize}
          onPressEnter={normalize}
        />
        <Button
          icon={<UnorderedListOutlined />}
          aria-label={back}
          title={back}
          onClick={() => { setManual(false); onChange(existing?.value); }}
        />
      </Space.Compact>
    );
  }

  const filtered = options.filter(option => option.value.toLowerCase().includes(query.toLowerCase()));
  const choices = filtered.length ? [{ label: t('tasks.form.approvedSkills'), options: filtered }] : [];
  if (!filtered.some(option => matches(option.value, query))) {
    choices.push({
      value: MANUAL,
      label: query ? t('tasks.form.useSkillName', { name: query }) : t('tasks.form.enterOtherSkill'),
    });
  }
  return (
    <Select
      {...field}
      allowClear
      value={existing?.value || undefined}
      placeholder={t('tasks.form.chooseOrEnterSkill')}
      showSearch={{
        filterOption: false,
        searchValue: search,
        onSearch: text => { typed.current = text; setSearch(text); },
      }}
      onOpenChange={open => {
        if (open) return;
        // Leaving the field keeps what was typed.
        const name = typed.current.trim();
        typed.current = '';
        setSearch('');
        if (name) onChange(approvedName(name));
      }}
      onChange={next => {
        typed.current = '';
        setManual(next === MANUAL);
        if (next !== MANUAL || query || value) onChange(next === MANUAL ? query : next);
        setSearch('');
      }}
      options={choices}
    />
  );
}
