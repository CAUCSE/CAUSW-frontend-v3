'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { FormProvider } from 'react-hook-form';

import { Box, Dialog, VStack } from '@causw/cds';

import {
  type Board,
  type BoardGroup,
  useGetWritableBoards,
} from '@/entities/board';
import {
  type PostCreateFormValues,
  type PostUpdateFormValues,
  usePostCreateForm,
} from '@/entities/post';

import { useNativeBackGuard } from '@/shared/hooks';
import { ImageUploadField, type ImageUploadFieldRef } from '@/shared/ui';
import { isMobile } from '@/shared/utils';

import { mapPostCreateFormToDto, mapPostUpdateFormToDto } from '../lib/mappers';
import { useCreatePostMutation, useUpdatePostMutation } from '../model';

import { PostBoardSelector } from './PostBoardSelector';
import { PostWriteBody } from './PostWriteBody';
import { PostWriteFooter } from './PostWriteFooter';
import { PostWriteHeader } from './PostWriteHeader';

interface PostWriteFormProps {
  onClose: (isDirty: boolean) => void;
  boardGroup: BoardGroup;
  postId?: string;
  initialData?: Partial<PostCreateFormValues>;
  initialImages?: string[];
}

export const PostWriteForm = ({
  onClose,
  boardGroup,
  postId,
  initialData,
  initialImages = [],
}: PostWriteFormProps) => {
  const isEdit = !!postId;
  const { data: boardData } = useGetWritableBoards({ boardGroup });
  const boards = useMemo(() => boardData?.boards ?? [], [boardData?.boards]);

  const form = usePostCreateForm(initialData);
  const { mutate: createPost, isPending: isCreatePostPending } =
    useCreatePostMutation(boardGroup);
  const { mutate: updatePost, isPending: isUpdatePostPending } =
    useUpdatePostMutation();

  const {
    handleSubmit,
    formState: { isValid, isDirty },
    watch,
    setValue,
  } = form;

  const currentTitle = watch('title');
  const currentContent = watch('content');
  const isAnonymous = watch('isAnonymous');
  const currentBoardId = watch('boardId');
  const currentVote = watch('vote');

  const imageUploadRef = useRef<ImageUploadFieldRef>(null);
  const [selectorOpen, setSelectorOpen] = useState(false);

  const selectedBoard = boards.find((b) => b.id === currentBoardId) ?? null;

  const onSubmit = async (data: PostCreateFormValues) => {
    const imageData = data.images as {
      existingImages?: string[];
      newImageFiles?: File[];
    };

    const existingImages = imageData?.existingImages ?? [];
    const newImageFiles = imageData?.newImageFiles ?? [];

    if (isEdit) {
      const updateData: PostUpdateFormValues = {
        ...data,
        existingImages,
        newImageFiles,
      };

      const updateDto = mapPostUpdateFormToDto(updateData);

      if (isUpdatePostPending) {
        return;
      }

      updatePost({
        postId,
        request: updateDto,
        images: newImageFiles,
      });
    } else {
      const createDto = mapPostCreateFormToDto(data, newImageFiles);

      if (isCreatePostPending) {
        return;
      }

      createPost({
        request: createDto,
        images: newImageFiles,
      });
    }
  };

  const handleBoardSelect = (board: Board) => {
    setValue('boardId', board.id, { shouldValidate: true, shouldDirty: true });
    setSelectorOpen(false);
  };

  const handleBack = useCallback(() => {
    if (selectorOpen) {
      setSelectorOpen(false);
    } else {
      onClose(isDirty);
    }
  }, [selectorOpen, isDirty, onClose]);

  useNativeBackGuard({
    guardKey: 'postWriteGuard',
    onBackAttempt: handleBack,
    onConfirmBack: () => window.history.go(-2),
  });

  useEffect(() => {
    if (boards.length === 1 && !currentBoardId) {
      setValue('boardId', boards[0].id, { shouldValidate: true });
    }
  }, [boards, currentBoardId, setValue]);

  const [visualViewPortHeight, setVisualViewPortHeight] = useState(
    window.visualViewport?.height,
  );

  useEffect(() => {
    const visualViewport = window.visualViewport;
    const handleResize = () => {
      setVisualViewPortHeight(visualViewport?.height);
    };
    visualViewport?.addEventListener('resize', handleResize);
    handleResize();
    return () => {
      visualViewport?.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <FormProvider {...form}>
      <VStack
        as="form"
        onSubmit={handleSubmit(onSubmit)}
        gap="none"
        className={!isMobile ? 'h-full' : undefined}
        style={isMobile ? { height: `${visualViewPortHeight}px` } : undefined}
      >
        <PostWriteHeader isSubmitActive={isValid} onBack={handleBack} />

        <PostWriteBody
          onSelectorClick={() => setSelectorOpen(true)}
          selectedBoard={selectedBoard}
          title={currentTitle}
          setTitle={(val) => setValue('title', val, { shouldDirty: true })}
          content={currentContent}
          setContent={(val) =>
            setValue('content', val, {
              shouldValidate: true,
              shouldDirty: true,
            })
          }
          vote={currentVote ?? null}
          setVote={(val) =>
            setValue('vote', val, { shouldValidate: true, shouldDirty: true })
          }
          isEdit={isEdit}
          hideBoardSelector={boards.length <= 1}
        />

        <Box className="m-5 mb-0">
          <ImageUploadField
            ref={imageUploadRef}
            name="images"
            setValue={setValue}
            showMainBadge
            initialImages={initialImages}
          />
        </Box>

        <Dialog.Footer>
          <PostWriteFooter
            onClickPhoto={() => imageUploadRef.current?.openFilePicker()}
            isAnonymous={isAnonymous}
            onChangeAnonymous={(val) =>
              setValue('isAnonymous', val, { shouldDirty: true })
            }
          />
        </Dialog.Footer>
      </VStack>

      <PostBoardSelector
        open={selectorOpen}
        onOpenChange={setSelectorOpen}
        selectedBoard={selectedBoard}
        onSelectBoard={handleBoardSelect}
        boards={boardData?.boards ?? []}
      />
    </FormProvider>
  );
};
