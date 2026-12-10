import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { TextField } from '@/components/common/TextField';
import { ROUTE_PATHS } from '@/constants/routePaths';
import { useAuth, useUpdateProfile } from '@/hooks/useAuth';
import { NICKNAME_MESSAGE, NICKNAME_RULE } from '@/types/SignupZodSchema';
import { parseAxiosError } from '@/utils/errorHandling';

import type { FormEvent } from 'react';
import type { PhotoDraft } from '@/hooks/usePackActions';

import {
  Actions,
  Fail,
  Fields,
  Main,
  Photo,
  PhotoActions,
  PhotoPick,
  Title,
} from '@/pages/ProfileEditPage.styles';
import defaultProfile from '@/assets/defaultProfile.png';

const BIO_LIMIT = 50;

// 프로필 고치기(프로필 설계 6.5). ProtectedRoute 안에 있어 로그인한 회원만 온다.
// 사진은 고르면 미리 보이기만 하고, 올리기는 저장할 때 한다(팩의 대표 사진과 같다).
export default function ProfileEditPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const update = useUpdateProfile();
  const [nickname, setNickname] = useState(user?.nickname ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [photo, setPhoto] = useState<PhotoDraft>({
    imageUrl: user?.profileImageUrl ?? '',
    file: null,
  });
  const [preview, setPreview] = useState<string | null>(null);
  const [nicknameError, setNicknameError] = useState('');
  const [failed, setFailed] = useState(false);

  const { file } = photo;
  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  if (!user) return null;

  // 보낸 뒤에 고친 값은 저장되지 않고 화면이 넘어가며 사라진다. 보내는 동안에는 칸을 잠근다.
  const saving = update.isPending;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setFailed(false);
    // 닉네임은 바꿀 때만 검사한다. 규칙이 생기기 전의 닉네임(데모 계정의 빈칸)도 그대로 둘 수 있다.
    if (nickname !== user.nickname && !NICKNAME_RULE.test(nickname)) {
      return setNicknameError(NICKNAME_MESSAGE);
    }
    setNicknameError('');
    update.mutate(
      { nickname, bio: bio.trim(), photo },
      {
        onSuccess: () => navigate(ROUTE_PATHS.myPage, { replace: true }),
        onError: (error) => {
          const { status, message } = parseAxiosError(error);
          if (status === 409) setNicknameError(message);
          else setFailed(true);
        },
      }
    );
  };

  return (
    <Main>
      <title>프로필 고치기 | 장비빨</title>
      <Title>프로필 고치기</Title>
      <Fields onSubmit={submit} noValidate>
        <Photo>
          <img src={preview ?? (photo.imageUrl || defaultProfile)} alt="" />
          <PhotoActions>
            <PhotoPick>
              사진 바꾸기
              <input
                type="file"
                accept="image/*"
                disabled={saving}
                onChange={(event) => {
                  const picked = event.target.files?.[0];
                  if (picked) setPhoto((current) => ({ ...current, file: picked }));
                  // 같은 파일을 다시 골라도 change가 나게 비운다.
                  event.target.value = '';
                }}
              />
            </PhotoPick>
            {(photo.file || photo.imageUrl) && (
              <Button
                type="button"
                variant="text"
                disabled={saving}
                onClick={() => setPhoto({ imageUrl: '', file: null })}
              >
                기본 사진으로
              </Button>
            )}
          </PhotoActions>
        </Photo>
        <TextField
          label="닉네임"
          value={nickname}
          maxLength={20}
          autoComplete="nickname"
          disabled={saving}
          error={nicknameError}
          onChange={(event) => setNickname(event.target.value)}
        />
        <TextField
          label="소개"
          value={bio}
          limit={BIO_LIMIT}
          maxLength={BIO_LIMIT}
          disabled={saving}
          onChange={(event) => setBio(event.target.value)}
        />
        {failed && <Fail role="alert">저장하지 못했어요. 다시 시도해 주세요</Fail>}
        <Actions>
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={saving}
            onClick={() => navigate(ROUTE_PATHS.myPage)}
          >
            취소
          </Button>
          <Button type="submit" variant="solid" size="lg" loading={saving}>
            저장
          </Button>
        </Actions>
      </Fields>
    </Main>
  );
}
