import { contactInfoSchema } from './foundationInfo.schema';

const contactRecord = {
  email: 'test@example.com',
  phone: '+380123456789',
  address: { uk: 'Українська адреса', en: 'English address' }
};

const link = (platform: string, url: string) => ({ platform, link: url, icon: `${platform.toLowerCase()}.svg` });

describe('contactInfoSchema social links', () => {
  it('keeps valid links in their saved order and skips invalid ones', () => {
    const result = contactInfoSchema.parse({
      ...contactRecord,
      socialLinks: [
        link('Facebook', 'https://facebook.com/foundation'),
        link('Instagram', 'example.com/social'),
        link('YouTube', 'https://youtube.com/@foundation'),
        link('Telegram', 'not a url'),
        link('TikTok', 'javascript:alert(1)'),
        link('X', 'http://x.com/foundation')
      ]
    });

    expect(result.socialLinks?.map(({ platform }) => platform)).toEqual(['Facebook', 'YouTube', 'X']);
  });

  it('keeps the rest of the contact record when a link is invalid', () => {
    const result = contactInfoSchema.parse({
      ...contactRecord,
      socialLinks: [link('Instagram', 'example.com/social')]
    });

    expect(result).toEqual({ ...contactRecord, socialLinks: [] });
  });

  it('skips links with a missing platform, link or icon', () => {
    const result = contactInfoSchema.parse({
      ...contactRecord,
      socialLinks: [
        { platform: 'Facebook', icon: 'facebook.svg' },
        { link: 'https://facebook.com/foundation', icon: 'facebook.svg' },
        { platform: 'Facebook', link: 'https://facebook.com/foundation' },
        link('Instagram', 'https://instagram.com/foundation')
      ]
    });

    expect(result.socialLinks?.map(({ platform }) => platform)).toEqual(['Instagram']);
  });

  it('keeps social links optional', () => {
    expect(contactInfoSchema.parse(contactRecord).socialLinks).toBeUndefined();
  });
});
