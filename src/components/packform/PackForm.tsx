import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';

import { Button } from '@/components/common/Button';
import { TextField } from '@/components/common/TextField';
import { TogglePill } from '@/components/common/Toggle';
import HashtagInput from '@/components/packform/HashtagInput';
import ItemRows from '@/components/packform/ItemRows';
import PackSummary from '@/components/packform/PackSummary';
import { HobbyFill } from '@/components/pack/HobbyVisual';
import { getHobbyById, HOBBIES } from '@/constants/categories';
import { PACK_LIMITS, packFormSchema, SILENT } from '@/utils/packForm';

import type { FormEvent, KeyboardEvent } from 'react';
import type { PhotoDraft } from '@/hooks/usePackActions';
import type { PackFormValues } from '@/utils/packForm';

import {
  Actions,
  ErrorText,
  Field,
  FieldLabel,
  Fields,
  Grid,
  Main,
  Photo,
  PhotoIcon,
  PhotoPick,
  Pills,
  RemovePhoto,
  Side,
  Title,
} from '@/components/packform/PackForm.styles';

const shown = (message?: string) => (message && message !== SILENT ? message : undefined);

// 팩 올리기와 고치기가 같이 쓰는 입력 화면(팩 작성 설계 6.1, 6.3, 6.4).
// 처음 누를 때 검사하고 그 뒤로는 고치는 대로 다시 검사한다. 틀리면 보내지 않고 첫 틀린 칸으로 초점을 옮긴다.
// 입력칸의 Enter는 폼을 보내지 않는다(가격 칸의 Enter는 줄 더하기, 해시태그의 Enter는 태그 확정).
// 대표 사진은 고르기만 하고, 올리기는 제출할 때 쓰는 쪽이 한다. 미리보기 사진은 alt를 비운다.
export default function PackForm({
  title,
  submitLabel,
  initial,
  initialImageUrl,
  busy,
  onSubmit,
  onCancel,
  onChange,
}: {
  title: '팩 올리기' | '팩 고치기';
  submitLabel: '올리기' | '저장';
  initial: PackFormValues;
  initialImageUrl: string;
  busy: boolean;
  onSubmit: (values: PackFormValues, photo: PhotoDraft) => void;
  onCancel: () => void;
  onChange?: (values: PackFormValues) => void;
}) {
  const {
    control,
    register,
    handleSubmit,
    watch,
    trigger,
    formState: { errors, isSubmitted },
  } = useForm<PackFormValues>({
    resolver: zodResolver(packFormSchema),
    defaultValues: initial,
    mode: 'onSubmit',
    reValidateMode: 'onChange',
    shouldFocusError: true,
  });

  const [imageUrl, setImageUrl] = useState(initialImageUrl);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const categoryId = useWatch({ control, name: 'categoryId' });
  const items = useWatch({ control, name: 'items' });

  // 한 번 검사한 뒤로는 구성품이 바뀔 때 구성품 전체(빈 줄, 개수)를 다시 본다.
  // 칸 하나만 다시 보면 "구성품을 하나 이상 적어 주세요" 같은 구성품 전체의 문구가 남는다.
  useEffect(() => {
    if (isSubmitted) void trigger('items');
  }, [items, isSubmitted, trigger]);
  const hobby = categoryId === null ? undefined : getHobbyById(categoryId);

  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (!onChange) return;
    const subscription = watch((values) => onChange(values as PackFormValues));
    return () => subscription.unsubscribe();
  }, [watch, onChange]);

  const shownPhoto = preview ?? (imageUrl || null);
  const itemsError = shown(errors.items?.message ?? errors.items?.root?.message);

  const submit = (event: FormEvent<HTMLFormElement>) =>
    handleSubmit((values) => onSubmit(values, { imageUrl, file }))(event);

  const blockEnterSubmit = (event: KeyboardEvent<HTMLFormElement>) => {
    // 사진 고르기 칸은 Enter로 파일 창을 연다.
    const { target } = event;
    if (event.key === 'Enter' && target instanceof HTMLInputElement && target.type !== 'file')
      event.preventDefault();
  };

  return (
    <Main>
      <Title>{title}</Title>
      <Grid noValidate onSubmit={submit} onKeyDown={blockEnterSubmit}>
        <Fields>
          <Field role="group" aria-label="취미">
            <FieldLabel>취미</FieldLabel>
            <Controller
              control={control}
              name="categoryId"
              render={({ field }) => (
                <Pills>
                  {HOBBIES.map((item, index) => (
                    <TogglePill
                      key={item.id}
                      ref={index === 0 ? field.ref : undefined}
                      pressed={field.value === item.id}
                      onClick={() => field.onChange(item.id)}
                    >
                      {item.name}
                    </TogglePill>
                  ))}
                </Pills>
              )}
            />
            {shown(errors.categoryId?.message) && (
              <ErrorText>{shown(errors.categoryId?.message)}</ErrorText>
            )}
          </Field>

          <Controller
            control={control}
            name="name"
            render={({ field }) => (
              <TextField
                {...field}
                label="팩 이름"
                limit={PACK_LIMITS.name}
                error={shown(errors.name?.message)}
              />
            )}
          />

          <Controller
            control={control}
            name="description"
            render={({ field }) => (
              <TextField {...field} multiline label="설명 (선택)" limit={PACK_LIMITS.description} />
            )}
          />

          <Field>
            <FieldLabel>구성품</FieldLabel>
            <ItemRows control={control} register={register} errors={errors} />
            {itemsError && <ErrorText>{itemsError}</ErrorText>}
          </Field>

          <Field>
            <FieldLabel>
              해시태그<em>선택</em>
            </FieldLabel>
            <Controller
              control={control}
              name="hashtags"
              render={({ field }) => <HashtagInput value={field.value} onChange={field.onChange} />}
            />
          </Field>
        </Fields>

        <Side>
          <Photo>
            {shownPhoto ? (
              <>
                <img src={shownPhoto} alt="" />
                <RemovePhoto
                  type="button"
                  aria-label="사진 빼기"
                  onClick={() => {
                    setFile(null);
                    setImageUrl('');
                  }}
                >
                  <X size={16} aria-hidden="true" />
                </RemovePhoto>
              </>
            ) : (
              <PhotoPick>
                {hobby && (
                  <PhotoIcon>
                    <HobbyFill hobby={hobby} iconSize="60%" />
                  </PhotoIcon>
                )}
                ＋ 대표 사진 (선택)
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                />
              </PhotoPick>
            )}
          </Photo>
          <PackSummary control={control} />
          <Actions>
            <Button type="button" variant="outline" size="lg" onClick={onCancel}>
              취소
            </Button>
            <Button type="submit" variant="solid" size="lg" loading={busy}>
              {submitLabel}
            </Button>
          </Actions>
        </Side>
      </Grid>
    </Main>
  );
}
