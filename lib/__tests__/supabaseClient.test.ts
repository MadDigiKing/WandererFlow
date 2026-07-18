import { supabase } from '../supabaseClient';

jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => ({
    auth: {},
    from: jest.fn(),
  })),
}));

describe('Supabase Client Configuration', () => {
  test('defines supabase client instance using mock', () => {
    expect(supabase).toBeDefined();
    expect(supabase.auth).toBeDefined();
    expect(supabase.from).toBeDefined();
  });
});
