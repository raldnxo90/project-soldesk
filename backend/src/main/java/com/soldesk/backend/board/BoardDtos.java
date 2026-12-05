package com.soldesk.backend.board;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** 게시판 요청·응답 형식 모음 */
public final class BoardDtos {

    private static final DateTimeFormatter FORMAT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    private BoardDtos() {
    }

    private static String format(LocalDateTime time) {
        return time == null ? null : time.format(FORMAT);
    }

    public record BoardCreateRequest(
            @NotBlank(message = "제목을 입력해 주세요.")
            @Size(max = 200, message = "제목은 200자 이하로 입력해 주세요.")
            String title,

            @NotBlank(message = "내용을 입력해 주세요.")
            String content
    ) {
    }

    public record BoardCreateResponse(Long id) {
    }

    /** 목록 화면용 (내용은 빼고 보낸다) */
    public record BoardListItem(
            Long id,
            String title,
            String writerNickname,
            int viewCount,
            String createdAt
    ) {
        public static BoardListItem of(Board board) {
            return new BoardListItem(board.getId(), board.getTitle(),
                    board.getWriter().getNickname(), board.getViewCount(), format(board.getCreatedAt()));
        }
    }

    /** 상세 화면용. writerUsername으로 프론트가 삭제 버튼을 보여줄지 정한다 */
    public record BoardDetail(
            Long id,
            String title,
            String content,
            String writerUsername,
            String writerNickname,
            int viewCount,
            String createdAt,
            String updatedAt
    ) {
        public static BoardDetail of(Board board) {
            return new BoardDetail(board.getId(), board.getTitle(), board.getContent(),
                    board.getWriter().getUsername(), board.getWriter().getNickname(),
                    board.getViewCount(), format(board.getCreatedAt()), format(board.getUpdatedAt()));
        }
    }
}
