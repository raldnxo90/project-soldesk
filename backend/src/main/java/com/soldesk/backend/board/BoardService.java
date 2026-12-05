package com.soldesk.backend.board;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.soldesk.backend.board.BoardDtos.BoardCreateRequest;
import com.soldesk.backend.board.BoardDtos.BoardDetail;
import com.soldesk.backend.board.BoardDtos.BoardListItem;
import com.soldesk.backend.common.PageResponse;
import com.soldesk.backend.member.Member;
import com.soldesk.backend.member.MemberService;

@Service
@Transactional(readOnly = true)
public class BoardService {

    private static final int MAX_PAGE_SIZE = 50;

    private final BoardRepository boardRepository;
    private final MemberService memberService;

    public BoardService(BoardRepository boardRepository, MemberService memberService) {
        this.boardRepository = boardRepository;
        this.memberService = memberService;
    }

    /** 최신 글이 위로 오도록 id 내림차순 */
    public PageResponse<BoardListItem> list(int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), MAX_PAGE_SIZE);
        Page<Board> result = boardRepository.findAll(
                PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "id")));
        List<BoardListItem> items = result.getContent().stream().map(BoardListItem::of).toList();
        return PageResponse.of(result, items);
    }

    /** 상세 조회 시 조회수 +1 */
    @Transactional
    public BoardDetail detail(Long id) {
        Board board = findBoard(id);
        board.increaseViewCount();
        return BoardDetail.of(board);
    }

    @Transactional
    public Long create(String username, BoardCreateRequest request) {
        Member writer = memberService.findByUsername(username);
        Board board = boardRepository.save(new Board(request.title(), request.content(), writer));
        return board.getId();
    }

    /** 작성자 본인만 삭제할 수 있다 */
    @Transactional
    public void delete(Long id, String username) {
        Board board = findBoard(id);
        if (!board.isWrittenBy(username)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "작성자만 삭제할 수 있습니다.");
        }
        boardRepository.delete(board);
    }

    private Board findBoard(Long id) {
        return boardRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "게시글을 찾을 수 없습니다."));
    }
}
