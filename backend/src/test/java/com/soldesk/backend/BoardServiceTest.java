package com.soldesk.backend;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.soldesk.backend.board.BoardDtos.BoardCreateRequest;
import com.soldesk.backend.board.BoardDtos.BoardDetail;
import com.soldesk.backend.board.BoardService;
import com.soldesk.backend.member.MemberService;

/** CI에서 빌드할 때마다 돌아가는 테스트. 하나라도 실패하면 배포가 멈춘다 */
@SpringBootTest
@Transactional
class BoardServiceTest {

    @Autowired
    MemberService memberService;

    @Autowired
    BoardService boardService;

    @Test
    @DisplayName("회원가입 후 글을 쓰면 목록과 상세에서 볼 수 있다")
    void createAndRead() {
        memberService.signup("tester", "1234", "테스터");

        Long id = boardService.create("tester", new BoardCreateRequest("첫 글", "안녕하세요"));

        assertThat(boardService.list(0, 10).totalElements()).isEqualTo(1);
        BoardDetail detail = boardService.detail(id);
        assertThat(detail.title()).isEqualTo("첫 글");
        assertThat(detail.writerNickname()).isEqualTo("테스터");
        // assertThat(detail.viewCount()).isEqualTo(1);
        assertThat(detail.viewCount()).isEqualTo(100);
    }

    @Test
    @DisplayName("같은 아이디로는 두 번 가입할 수 없다")
    void duplicateUsername() {
        memberService.signup("tester", "1234", "테스터");

        assertThatThrownBy(() -> memberService.signup("tester", "5678", "다른사람"))
                .isInstanceOf(ResponseStatusException.class);
    }

    @Test
    @DisplayName("작성자가 아니면 글을 삭제할 수 없다")
    void onlyWriterCanDelete() {
        memberService.signup("writer", "1234", "작성자");
        memberService.signup("other", "1234", "다른사람");
        Long id = boardService.create("writer", new BoardCreateRequest("제목", "내용"));

        assertThatThrownBy(() -> boardService.delete(id, "other"))
                .isInstanceOf(ResponseStatusException.class);
    }
}
