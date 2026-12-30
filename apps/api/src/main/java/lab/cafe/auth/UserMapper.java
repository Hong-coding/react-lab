package lab.cafe.auth;

import java.time.Instant;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.jspecify.annotations.Nullable;

@Mapper
interface UserMapper {

    @Nullable LoginUser findForLogin(String email);

    @Nullable User findByAccessHash(@Param("hash") String hash, @Param("now") Instant now);

    @Nullable Long findSessionId(@Param("refreshHash") String refreshHash, @Param("now") Instant now);

    void insertSession(@Param("userId") long userId, @Param("s") Session session);

    int rotateSession(@Param("id") long id, @Param("oldRefreshHash") String oldRefreshHash,
            @Param("s") Session session);

    void expireAccess(@Param("accessHash") String accessHash, @Param("at") Instant at);

    void deleteSession(String refreshHash);

    void deleteExpiredSessions(Instant now);
}
