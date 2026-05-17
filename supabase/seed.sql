insert into public.users (id, email, full_name)
values
  ('00000000-0000-0000-0000-000000000001', 'alex@example.com', 'Alex'),
  ('00000000-0000-0000-0000-000000000002', 'sam@example.com', 'Sam')
on conflict (id) do nothing;

insert into public.couples (id, name, invitation_code, created_by)
values
  ('10000000-0000-0000-0000-000000000001', 'Alex and Sam', 'repair01', '00000000-0000-0000-0000-000000000001')
on conflict (id) do nothing;

insert into public.couple_members (id, couple_id, user_id, role)
values
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'partner_a'),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'partner_b')
on conflict (id) do nothing;

insert into public.repair_sessions (id, couple_id, conflict_theme, started_by, status, ai_summary)
values
  (
    '30000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000001',
    'Feeling dismissed during logistics stress',
    '00000000-0000-0000-0000-000000000001',
    'completed',
    'This session focused on slowing down defensiveness and acknowledging impact before intent.'
  )
on conflict (id) do nothing;

insert into public.repair_entries (id, repair_session_id, user_id, partner_role, what_happened, felt, needed, repair_ask)
values
  (
    '40000000-0000-0000-0000-000000000001',
    '30000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000001',
    'partner_a',
    'I felt brushed past when we were rushing through plans.',
    'Anxious and alone',
    'Reassurance and eye contact',
    'Slow down and check in with me before solving'
  ),
  (
    '40000000-0000-0000-0000-000000000002',
    '30000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000002',
    'partner_b',
    'I felt flooded by the pace of the conversation and went quiet.',
    'Overwhelmed',
    'A short pause and a calmer tone',
    'Agree on a reset before continuing'
  )
on conflict (id) do nothing;

insert into public.repair_reflections (id, repair_session_id, user_id, partner_role, heard_statement, understanding_statement, ownership_statement)
values
  (
    '50000000-0000-0000-0000-000000000001',
    '30000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000002',
    'partner_b',
    'What I hear you saying is that you felt alone when I moved too quickly.',
    'I can understand why that felt painful.',
    'One thing I can own is getting defensive before I validated your experience.'
  ),
  (
    '50000000-0000-0000-0000-000000000002',
    '30000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000001',
    'partner_a',
    'What I hear you saying is that you felt overwhelmed and shut down.',
    'I can understand why that felt intense.',
    'One thing I can own is pressing harder when I got anxious.'
  )
on conflict (id) do nothing;

insert into public.repair_agreements (id, repair_session_id, couple_id, agreement_text, conflict_theme, ownership_partner_a, ownership_partner_b)
values
  (
    '60000000-0000-0000-0000-000000000001',
    '30000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000001',
    'Next time this pattern starts, we will pause the logistics debate, name the stress out loud, and ask one clear need before solving.',
    'Feeling dismissed during logistics stress',
    'I can own that I sounded sharp when I felt overloaded.',
    'I can own that I defended my intent before slowing down to hear the impact.'
  )
on conflict (id) do nothing;

insert into public.daily_checkins (id, couple_id, user_id, appreciated, need_today, love_well_today, protect_today)
values
  (
    '70000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000001',
    'You stayed patient with me when the morning felt hectic.',
    'A little more reassurance before we jump into logistics.',
    'Ask how your body is doing before we solve problems.',
    'Our tone when we are both stressed.'
  )
on conflict (id) do nothing;

insert into public.pattern_insights (id, couple_id, repair_session_id, pattern_name, summary)
values
  (
    '80000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000001',
    '30000000-0000-0000-0000-000000000001',
    'defensiveness',
    'The pattern may be becoming the enemy, not either of you. Impact often needs acknowledgment before intent can be heard.'
  )
on conflict (id) do nothing;
