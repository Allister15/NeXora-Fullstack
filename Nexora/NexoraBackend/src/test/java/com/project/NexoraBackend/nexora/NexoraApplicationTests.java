package com.project.NexoraBackend.nexora;

import com.project.NexoraBackend.nexora.NexoraApplication;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest(classes = NexoraApplication.class)
@ActiveProfiles("test")
class NexoraApplicationTests {

	@Test
	void contextLoads() {
	}

}
