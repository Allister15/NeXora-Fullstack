package com.project.NexoraBackend.nexora.auth.mapper;

import com.project.NexoraBackend.nexora.auth.dto.UserResponse;
import com.project.NexoraBackend.nexora.auth.entity.User;
import org.springframework.stereotype.Component;

@Component
public class UserMapper {

	public UserResponse toResponse(User user) {
		return new UserResponse(
				user.getId(),
				user.getEmail(),
				user.getOwnerName(),
				user.getBusinessName(),
				user.getCreatedAt()
		);
	}

}
